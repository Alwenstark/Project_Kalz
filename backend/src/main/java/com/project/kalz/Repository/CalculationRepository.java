package com.project.kalz.Repository;

import com.project.kalz.Model.Calculation;
import com.project.kalz.Model.Enum.Status;
import com.project.kalz.Model.Enum.TripType;
import com.project.kalz.Model.Enum.Week;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface CalculationRepository extends JpaRepository<Calculation, Long> {
    Optional<Calculation> findByVehicleNoAndBillDateAndWeekAndTripType(String vehicleNo, String billDate, Week week, TripType tripType);
    List<Calculation> findAllByVehicleNo(String vehicleNo);
    List<Calculation> findAllByVehicleNoAndStatus(String vehicleNo, Status status);


}
