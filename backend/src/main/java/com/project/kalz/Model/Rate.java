package com.project.kalz.Model;

import jakarta.persistence.Entity;
import jakarta.persistence.Id;
import jakarta.persistence.Column;
import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

@Entity
@NoArgsConstructor
@AllArgsConstructor
@Getter
@Setter
public class Rate {

    @Id
    private int id = 1;

    @Column(nullable = false)
    private double weekdayRate;

    @Column(nullable = false)
    private double sundayRate;

    private double weekdayRate1;

    private double sundayRate1;
}
