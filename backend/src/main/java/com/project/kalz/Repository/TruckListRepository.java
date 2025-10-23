package com.project.kalz.Repository;

import com.project.kalz.Model.TruckList;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import java.util.Optional;


@Repository
public interface TruckListRepository extends JpaRepository<TruckList,Long> {
    Optional<TruckList> findByVehicleNo(String vehicleNo);

}
