package com.project.kalz.Service;

import com.project.kalz.Model.Rate;
import com.project.kalz.Repository.RateRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

@Service
public class RateService {

    @Autowired
    private RateRepository rateRepository;

    public Rate getRates() {
        return rateRepository.findById(1).orElse(null);
    }

    public Rate updateRate(Rate rate){
        rate.setId(1);
        return rateRepository.save(rate);
    }
}
