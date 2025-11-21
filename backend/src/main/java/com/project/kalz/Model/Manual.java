package com.project.kalz.Model;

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
        name = "manual",
        uniqueConstraints = @UniqueConstraint(columnNames = {"vehicle_no", "billDate", "week"})
)
public class Manual {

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
    private BigDecimal totalAmount;

    @Column(name = "weekday_amount", precision = 10, scale = 2)
    private BigDecimal weekdayAmount;

    @Column(name = "sunday_amount", precision = 10, scale = 2)
    private BigDecimal sundayAmount;

    @Column(name = "total_ton", nullable = false)
    private double totalTon;

    @Column(name = "weekday_ton", nullable = false)
    private double weekdayTon;

    @Column(name = "sunday_ton", nullable = false)
    private double sundayTon;

    @Column(name = "total_trips", nullable = false)
    private double totalTrips;

    @Column(name = "weekday_trip", nullable = false)
    private double weekdayTrip;

    @Column(name = "sunday_trip", nullable = false)
    private double sundayTrip;

    @Enumerated(EnumType.STRING)
    private TripType tripType;
}
