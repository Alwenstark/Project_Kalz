package com.project.kalz.Controller;

import com.project.kalz.Service.EmailFetchService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
public class EmailFetchController {

    private final EmailFetchService emailFetchService;

    @Autowired
    public EmailFetchController(EmailFetchService emailFetchService) {
        this.emailFetchService = emailFetchService;
    }

    @GetMapping("/fetch")
    public String fetchEmails() {
        emailFetchService.fetchEmails();
        return "✅ Email fetch triggered successfully!";
    }
}
