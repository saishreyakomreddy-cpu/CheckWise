package com.example.CheckWise.dto;

import com.fasterxml.jackson.annotation.JsonProperty;
import lombok.Data;

@Data
public class ChessComUserDTO {

    @JsonProperty("username")
    private String username;

    @JsonProperty("url")
    private String profileUrl;

    @JsonProperty("country")
    private String country;

}
