package com.project.kalz.Model;

import com.project.kalz.Model.Enum.PaymentMode;
import com.project.kalz.Model.Enum.Status;
import com.project.kalz.Model.Enum.TripType;
import com.project.kalz.Model.Enum.Week;
import jakarta.persistence.*;
import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

import java.math.BigDecimal;

@Entity
@NoArgsConstructor
@AllArgsConstructor
@Getter
@Setter
@Table(
        name = "calculation",
        uniqueConstraints = @UniqueConstraint(columnNames = {"vehicle_no", "billDate", "week"})
)
public class Calculation {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(name = "billDate", nullable = false)
    private String billDate;

    @Enumerated(EnumType.STRING)
    private Week week;

    @Enumerated(EnumType.STRING)
    private Status status;

    @Column(name = "transport_name", nullable = false)
    private String transportName;

    @Column(name = "vehicle_no", nullable = false)
    private String vehicleNo;

    @Column(name = "total_amount", precision = 10, scale = 2)
    private BigDecimal total_amount;

    @Column(name = "weekday_amount", precision = 10, scale = 2)
    private BigDecimal weekday_amount;

    @Column(name = "sunday_amount", precision = 10, scale = 2)
    private BigDecimal sunday_amount;

    @Column(name = "total_ton", precision = 10, scale = 2, nullable = false)
    private BigDecimal total_ton;

    @Column(name = "weekday_ton", nullable = false)
    private double weekday_ton;

    @Column(name = "sunday_ton", nullable = false, precision = 10, scale = 2)
    private BigDecimal sunday_ton;

    @Column(name = "total_trips", nullable = false)
    private double total_trips;

    @Column(name = "weekday_trip", nullable = false)
    private double weekday_trip;

    @Column(name = "sunday_trip", nullable = false)
    private double sunday_trip;

    @Enumerated(EnumType.STRING)
    private TripType tripType;
}
