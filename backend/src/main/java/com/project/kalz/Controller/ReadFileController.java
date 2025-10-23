package com.project.kalz.Controller;

import com.project.kalz.Service.ReadFileService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.*;

@RestController
public class ReadFileController {

    @Autowired
    private ReadFileService readFileService;

    @PostMapping("/read")
    public String processAllFiles() {
        try {
            readFileService.processAllUploadedFiles();
            return "✅ All uploaded Excel files processed and deleted successfully!";
        } catch (Exception e) {
            e.printStackTrace();
            return "❌ Error while processing files: " + e.getMessage();
        }
    }

}
