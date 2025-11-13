package com.project.kalz.Repository;

import com.project.kalz.Model.Bills;
import com.project.kalz.Model.Enum.Status;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

public interface BillsRepository extends JpaRepository<Bills,Long> {

    Optional<Bills> findByVehicleNoAndBillDate(String vehicleNo, String billDate);

    List<Bills> findAllByVehicleNoAndBillDate(String vehicleNo, String billDate);

    List<Bills> findAllByStatus(Status status);

}
