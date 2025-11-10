package com.project.kalz.Model;

import com.project.kalz.Model.Enum.PaymentMode;
import com.project.kalz.Model.Enum.PaymentStatus;
import com.project.kalz.Model.Enum.Status;
import com.project.kalz.Model.Enum.TripType;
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
        name = "bills",
        uniqueConstraints = @UniqueConstraint(columnNames = {"vehicle_no", "billDate"})
)
public class Bills {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Enumerated(EnumType.STRING)
    private Status status;

    @Column(name = "billDate", nullable = false)
    private String billDate;

    @Column(name = "paymentDate", nullable = true)
    private String paymentDate;

    @Column(name = "transport_name", nullable = false)
    private String transportName;

    @Column(name = "vehicle_no", nullable = false)
    private String vehicleNo;

    @Column(name = "balance_amount", precision = 10, scale = 2, nullable = false)
    private BigDecimal balance_amount = BigDecimal.ZERO;

    @Column(name = "total_amount", precision = 10, scale = 2, nullable = false)
    private BigDecimal total_amount = BigDecimal.ZERO;

    @Column(name = "diesel_amount", precision = 10, scale = 2, nullable = false)
    private BigDecimal diesel_amount = BigDecimal.ZERO;

    @Column(name = "total_weekday_amount", precision = 10, scale = 2, nullable = false)
    private BigDecimal total_weekday_amount = BigDecimal.ZERO;

    @Column(name = "tax", precision = 10, scale = 2, nullable = false)
    private BigDecimal tax = BigDecimal.ZERO;

    @Column(name = "rto", precision = 10, scale = 2, nullable = false)
    private BigDecimal rto = BigDecimal.ZERO;

    @Column(name = "total_sunday_amount", precision = 10, scale = 2, nullable = false)
    private BigDecimal total_sunday_amount = BigDecimal.ZERO;

    @Column(name = "total_ton", precision = 10, scale = 2, nullable = false)
    private BigDecimal total_ton = BigDecimal.ZERO;

    @Column(name = "total_weekday_ton", nullable = false)
    private double total_weekday_ton = 0.0;

    @Column(name = "total_sunday_ton", precision = 10, scale = 2, nullable = false)
    private BigDecimal total_sunday_ton = BigDecimal.ZERO;

    @Column(name = "total_trips", nullable = false)
    private double total_trips = 0;

    @Enumerated(EnumType.STRING)
    private PaymentStatus payment_status;

    @Enumerated(EnumType.STRING)
    private PaymentMode mode_of_pay;

    @Enumerated(EnumType.STRING)
    private TripType tripType;
}
