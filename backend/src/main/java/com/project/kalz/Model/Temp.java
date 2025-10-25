package com.project.kalz.Model;

import com.project.kalz.Model.Enum.TripType;
import com.project.kalz.Model.Enum.Week;
import jakarta.persistence.*;
import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

@Entity
@NoArgsConstructor
@AllArgsConstructor
@Getter
@Setter
public class Temp {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    private String vehicleNo;

    private int lst_trips;

    private int incentive_trips;

    private double lst_ton;

    private double incentive_ton;

    @Enumerated(EnumType.STRING)
    private Week week;

    @Enumerated(EnumType.STRING)
    private TripType tripType;

    private String date;
}
