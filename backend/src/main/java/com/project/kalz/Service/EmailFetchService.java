package com.project.kalz.Service;

import com.project.kalz.Model.ProcessedFile;
import com.project.kalz.Repository.ProcessedFileRepository;
import com.project.kalz.Repository.TempRepository;
import jakarta.annotation.PostConstruct;
import jakarta.mail.*;
import jakarta.mail.search.*;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import com.project.kalz.Model.Temp;

import java.io.File;
import java.io.FileOutputStream;
import java.io.InputStream;
import java.text.SimpleDateFormat;
import java.util.Calendar;
import java.util.Date;
import java.util.Optional;
import java.util.Properties;

@Slf4j
@Service
public class EmailFetchService {

    @Autowired
    private ReadFileService readFileService;

    @Autowired
    private TempRepository tempRepository;

    @Autowired
    private CalculationService calculationService;

    @Autowired
    private ProcessedFileRepository processedFileRepository;

    private static final String HOST = "imap.gmail.com";
    private static final String USERNAME = "alwenperara44@gmail.com";
    private static final String PASSWORD = "rnfkexrzidxbufqu";
    private static final String SAVE_DIR = "temps/";

    private Store store;

    @PostConstruct
    public void init() {
        try {
            Properties props = new Properties();
            props.put("mail.store.protocol", "imaps");
            props.put("mail.imaps.host", HOST);
            props.put("mail.imaps.port", "993");
            props.put("mail.imaps.ssl.enable", "true");

            Session session = Session.getDefaultInstance(props);
            store = session.getStore("imaps");
            store.connect(HOST, USERNAME, PASSWORD);

            System.out.println("✅ Gmail connected and will stay alive!");
        } catch (Exception e) {
            e.printStackTrace();
            System.out.println("❌ Failed to connect Gmail: " + e.getMessage());
        }
    }

    public void heartBeat() {
        String sender = "perara2073@gmail.com";
        Date lastProcessedDate = getLastProcessedDateFromDB();

        // ✅ Returns true if new files were downloaded
        boolean newFilesProcessed = fetchEmailsFromSender(sender, lastProcessedDate);

        if (!newFilesProcessed) {
            System.out.println("💤 No new files to process. Heartbeat ends here.");
            return;
        }

        try {
            readFileService.processAllUploadedFiles();
            System.out.println("✅ All uploaded Excel files processed and deleted successfully!");
        } catch (Exception e) {
            log.error("❌ Error processing files: ", e);
        }

        calculationService.calculateAndSaveBills();
        System.out.println("✅ Bills calculated and saved successfully.");
    }


    public boolean fetchEmailsFromSender(String senderEmail, Date lastProcessedDate) {
        boolean newFilesProcessed = false;

        try {
            if (store == null || !store.isConnected()) {
                System.out.println("⚠️ Store disconnected. Reconnecting...");
                store.connect(HOST, USERNAME, PASSWORD);
            }

            Folder inbox = store.getFolder("INBOX");
            inbox.open(Folder.READ_ONLY);

            // Date range logic (same as before)
            Date startDate, endDate;
            if (lastProcessedDate != null) {
                Calendar cal = Calendar.getInstance();
                cal.setTime(lastProcessedDate);
                cal.add(Calendar.SECOND, 1);
                startDate = cal.getTime();
                endDate = new Date();
            } else {
                Calendar today = Calendar.getInstance();
                int day = today.get(Calendar.DAY_OF_MONTH);
                Calendar periodStart = Calendar.getInstance();
                Calendar periodEnd = Calendar.getInstance();

                if (day > 15) {
                    periodStart.set(Calendar.DAY_OF_MONTH, 1);
                    periodEnd.set(Calendar.DAY_OF_MONTH, 30);
                } else {
                    periodStart.add(Calendar.MONTH, -1);
                    periodStart.set(Calendar.DAY_OF_MONTH, 16);
                    periodEnd.setTime(periodStart.getTime());
                    periodEnd.set(Calendar.DAY_OF_MONTH, periodStart.getActualMaximum(Calendar.DAY_OF_MONTH));
                }
                startDate = periodStart.getTime();
                endDate = periodEnd.getTime();
            }

            System.out.println("📆 Fetching emails from: " + startDate + " to " + endDate +
                    " from sender: " + senderEmail);

            SearchTerm finalTerm = new AndTerm(
                    new FromStringTerm(senderEmail),
                    new AndTerm(
                            new ReceivedDateTerm(ComparisonTerm.GE, startDate),
                            new ReceivedDateTerm(ComparisonTerm.LE, endDate)
                    )
            );

            Message[] messages = inbox.search(finalTerm);
            System.out.println("📬 Found " + messages.length + " emails from " + senderEmail);

            for (Message message : messages) {
                System.out.println("✅ Processing email | Subject: " + message.getSubject());
                // ✅ Returns true if at least one new file is processed
                boolean fileProcessed = processAttachments(message);
                newFilesProcessed = newFilesProcessed || fileProcessed;
            }

            inbox.close(false);
            System.out.println("📦 Email processing done!");
        } catch (Exception e) {
            e.printStackTrace();
            System.out.println("❌ Error fetching emails: " + e.getMessage());
        }

        return newFilesProcessed;
    }


    private boolean isFromSender(Message message, String senderEmail) throws Exception {
        Address[] fromAddresses = message.getFrom();
        if (fromAddresses != null) {
            for (Address address : fromAddresses) {
                if (address.toString().toLowerCase().contains(senderEmail.toLowerCase())) {
                    return true;
                }
            }
        }
        return false;
    }

    private boolean processAttachments(Message message) throws Exception {
        boolean newFileProcessed = false;

        if (!message.isMimeType("multipart/*")) return false;

        Multipart multipart = (Multipart) message.getContent();
        for (int i = 0; i < multipart.getCount(); i++) {
            BodyPart bodyPart = multipart.getBodyPart(i);
            if (!Part.ATTACHMENT.equalsIgnoreCase(bodyPart.getDisposition())) continue;

            String originalName = bodyPart.getFileName();
            if (!originalName.endsWith(".xls") && !originalName.endsWith(".xlsx")) continue;

            if (isFileProcessed(originalName)) continue;

            File dir = new File(SAVE_DIR);
            if (!dir.exists()) dir.mkdirs();

            File file = new File(SAVE_DIR + originalName);
            try (InputStream is = bodyPart.getInputStream();
                 FileOutputStream fos = new FileOutputStream(file)) {
                byte[] buf = new byte[4096];
                int bytesRead;
                while ((bytesRead = is.read(buf)) != -1) fos.write(buf, 0, bytesRead);
            }

            System.out.println("💾 Saved new attachment: " + file.getName());

            processedFileRepository.save(new ProcessedFile(null, originalName, new Date()));
            newFileProcessed = true; // ✅ Mark that we processed at least one new file
        }

        return newFileProcessed;
    }


    public boolean isFileProcessed(String fileName) {
        boolean exists = processedFileRepository.existsByFileName(fileName);
        if (exists) {
            System.out.println("⚠️ File already processed: " + fileName);
        }
        return exists;
    }

    private Date getLastProcessedDateFromDB() {
        Optional<Temp> optionalTemp = tempRepository.findTopByOrderByIdDesc();
        if (optionalTemp.isPresent()) {
            Temp temp = optionalTemp.get();
            if (temp.getDate() != null && temp.getDate().contains("to")) {
                String toDateStr = temp.getDate().split("to")[1].trim();
                try {
                    return new SimpleDateFormat("dd/MM/yyyy").parse(toDateStr);
                } catch (Exception e) {
                    e.printStackTrace();
                }
            }
        }
        return null;
    }

}
