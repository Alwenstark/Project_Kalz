package com.project.kalz.Controller;

import com.project.kalz.Model.Rate;
import com.project.kalz.Service.RateService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RestController;

@RestController
public class RateController {

    @Autowired
    private RateService rateService;

    @GetMapping("/getRates")
    public Rate getRate(){
        return rateService.getRates();
    }

    @PostMapping("/setRates")
    public Rate setRate(@RequestBody Rate rate){
        return rateService.updateRate(rate);
    }
}
