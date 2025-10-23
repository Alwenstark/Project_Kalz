package com.project.kalz.Service;

import jakarta.annotation.PostConstruct;
import jakarta.mail.*;
import jakarta.mail.search.*;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.io.File;
import java.io.FileOutputStream;
import java.io.InputStream;
import java.text.SimpleDateFormat;
import java.util.Calendar;
import java.util.Date;
import java.util.Properties;

@Slf4j
@Service
public class EmailFetchService {

    @Autowired
    private ReadFileService readFileService;

    private static final String HOST = "imap.gmail.com";
    private static final String USERNAME = "alwenperara44@gmail.com";
    private static final String PASSWORD = "rnfkexrzidxbufqu";
    private static final String SAVE_DIR = "uploads/";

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
        fetchEmailsFromSender(sender, lastProcessedDate);
        updateLastProcessedDateInDB(new Date());
        try {
            readFileService.processAllUploadedFiles();
            System.out.println("All uploaded Excel files processed and deleted successfully!");
        } catch (Exception e) {
            log.error("error: ", e);
        }
    }

    public void fetchEmailsFromSender(String senderEmail, Date lastProcessedDate) {
        try {
            if (store == null || !store.isConnected()) {
                System.out.println("⚠️ Store disconnected. Reconnecting...");
                store.connect(HOST, USERNAME, PASSWORD);
            }

            Folder inbox = store.getFolder("INBOX");
            inbox.open(Folder.READ_ONLY);

            // Determine date range
            Date startDate;
            Date endDate;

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

            // ✅ Use combined search filter (Sender + Date Range)
            SearchTerm senderTerm = new FromStringTerm(senderEmail);
            SearchTerm startTerm = new ReceivedDateTerm(ComparisonTerm.GE, startDate);
            SearchTerm endTerm = new ReceivedDateTerm(ComparisonTerm.LE, endDate);
            SearchTerm finalTerm = new AndTerm(senderTerm, new AndTerm(startTerm, endTerm));

            Message[] messages = inbox.search(finalTerm);

            System.out.println("📬 Found " + messages.length + " emails from " + senderEmail +
                    " in the period");

            for (Message message : messages) {
                System.out.println("✅ Processing email | Subject: " + message.getSubject());
                processAttachments(message);
            }

            inbox.close(false);
            System.out.println("📦 Email processing done!");
        } catch (Exception e) {
            e.printStackTrace();
            System.out.println("❌ Error fetching emails: " + e.getMessage());
        }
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

    private void processAttachments(Message message) throws Exception {
        if (message.getContentType().contains("multipart")) {
            Multipart multipart = (Multipart) message.getContent();
            for (int i = 0; i < multipart.getCount(); i++) {
                BodyPart bodyPart = multipart.getBodyPart(i);
                if (Part.ATTACHMENT.equalsIgnoreCase(bodyPart.getDisposition()) &&
                        (bodyPart.getFileName().endsWith(".xls") || bodyPart.getFileName().endsWith(".xlsx"))) {

                    File dir = new File(SAVE_DIR);
                    if (!dir.exists()) dir.mkdirs();

                    String originalName = bodyPart.getFileName();
                    File existingFile = new File(SAVE_DIR + originalName);

                    // ✅ Check if file already exists
                    if (existingFile.exists()) {
                        System.out.println("⚠️ Skipping duplicate file: " + originalName);
                        continue;
                    }

                    // ✅ Optional: check attachment size (extra safety)
                    long size = bodyPart.getSize();
                    if (existingFile.exists() && existingFile.length() == size) {
                        System.out.println("⚠️ Skipping same-size file: " + originalName);
                        continue;
                    }

                    // ✅ Save only new files
                    String timestamp = new SimpleDateFormat("yyyyMMdd_HHmmss").format(new Date());
                    String filePath = SAVE_DIR + originalName; // same name, no timestamp this time

                    try (InputStream is = bodyPart.getInputStream();
                         FileOutputStream fos = new FileOutputStream(filePath)) {
                        byte[] buf = new byte[4096];
                        int bytesRead;
                        while ((bytesRead = is.read(buf)) != -1) {
                            fos.write(buf, 0, bytesRead);
                        }
                    }

                    System.out.println("💾 Saved new attachment: " + filePath);
                }
            }
        }
    }


    // TODO: replace with real DB fetch
    private Date getLastProcessedDateFromDB() {
        return null;
    }

    // TODO: replace with real DB update
    private void updateLastProcessedDateInDB(Date date) {
        System.out.println("✅ Last processed date updated to: " + date);
    }
}
