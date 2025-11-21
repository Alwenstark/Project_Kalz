package com.project.kalz.Repository;

import com.project.kalz.Model.Enum.Week;
import com.project.kalz.Model.Manual;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

public interface ManualBillRepository extends JpaRepository<Manual,Long> {
    List<Manual> findByVehicleNoAndBillDateAndWeek(String vehicleNo, String billDate, Week week);
    List<Manual> findByVehicleNoAndBillDate(String vehicleNo, String billDate);

}
