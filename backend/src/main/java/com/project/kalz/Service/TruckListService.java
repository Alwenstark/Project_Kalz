package com.project.kalz.Service;

import com.project.kalz.Model.TransportList;
import com.project.kalz.Repository.TransportRepository;
import com.project.kalz.Repository.TruckListRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import com.project.kalz.Model.TruckList;

import java.util.List;

@Service
public class TruckListService {

    @Autowired
    private final TruckListRepository truckListRepository;
    private final TransportRepository transportRepository;

    public TruckListService(TruckListRepository truckListRepository, TransportRepository transportRepository) {
        this.truckListRepository = truckListRepository;
        this.transportRepository = transportRepository;
    }

    public TruckList addTruck(TruckList truck){
        truck.setVehicleNo(normalizeTruckNo(truck.getVehicleNo()));
        return truckListRepository.save(truck);
    }


    public List<TruckList> getAllTruckList(){
        return truckListRepository.findAll();
    }

    public TransportList addTransport(TransportList transportList){
        return transportRepository.save(transportList);
    }

    public List<TransportList> getAllTransportList(){
        return transportRepository.findAll();
    }

    private String normalizeTruckNo(String truckNo) {
        if (truckNo == null) return "";
        return truckNo.replaceAll("\\s+", "").toUpperCase();
    }

}
