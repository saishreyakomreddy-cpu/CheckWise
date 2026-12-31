package com.example.CheckWise.controller;

import org.springframework.http.HttpStatus;
import org.springframework.http.HttpStatusCode;
import org.springframework.http.ResponseEntity;
import org.springframework.stereotype.Component;
import org.springframework.web.bind.annotation.CrossOrigin;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestMethod;
import org.springframework.web.bind.annotation.RestController;

@RestController
@Component
@CrossOrigin
public class HomeController {

    @RequestMapping(method = RequestMethod.GET, path = "/", produces ="application/json")
    public ResponseEntity<String> hello()
    {
        return new ResponseEntity<String>("Hello World" ,HttpStatus.OK);
    }

}
