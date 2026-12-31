package com.example.CheckWise.dto;

import lombok.Data;

@Data
public class PGNGameDTO {
    String pgn;
    Integer depth;
    String engine;
}
