package com.project.kalz.Controller;

import com.project.kalz.Model.TransportList;
import com.project.kalz.Model.TruckList;
import com.project.kalz.Service.TruckListService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

@RestController
public class TruckListController {

    @Autowired
    private TruckListService truckListService;

    @GetMapping("/get/trucks")
    public List<TruckList> getAllTrucks(){
        return truckListService.getAllTruckList();
    }

    @PostMapping("/add/trucks")
    public TruckList addTruck(@RequestBody TruckList truck) {
        return truckListService.addTruck(truck);
    }

    @GetMapping("/get/transport")
    public List<TransportList> getAllTransport(){
        return truckListService.getAllTransportList();
    }

    @PostMapping("/add/transport")
    public TransportList addTransport(@RequestBody TransportList transport) {
        return truckListService.addTransport(transport);
    }
}
