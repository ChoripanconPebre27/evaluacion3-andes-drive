package cl.andesdrive.model;

import io.swagger.v3.oas.annotations.media.Schema;
import jakarta.persistence.*;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import lombok.*;

@Entity
@Table(name = "vehiculos")
@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
@Schema(description = "Vehículo disponible en la flota de AndesDrive")
public class Vehiculo {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Schema(description = "ID único del vehículo", example = "1", accessMode = Schema.AccessMode.READ_ONLY)
    private Long id;

    @NotBlank(message = "La patente es obligatoria")
    @Column(unique = true)
    @Schema(description = "Placa patente única", example = "RT-XY-89")
    private String patente;

    @NotBlank(message = "La marca es obligatoria")
    @Schema(description = "Fabricante del vehículo", example = "Toyota")
    private String marca;

    @NotBlank(message = "El modelo es obligatorio")
    @Schema(description = "Modelo del vehículo", example = "RAV4 Hybrid")
    private String modelo;

    @NotNull(message = "El año es obligatorio")
    @Min(value = 2018, message = "Solo se permiten vehículos desde el año 2018")
    @Schema(description = "Año de fabricación", example = "2025")
    private Integer anio;

    @NotNull(message = "La tarifa diaria es obligatoria")
    @Min(value = 10000, message = "La tarifa mínima diaria es 10000")
    @Schema(description = "Costo de arriendo por día en pesos", example = "55000.0")
    private Double tarifaDiaria;

    @Schema(description = "Estado operativo: DISPONIBLE, ARRENDADO o TALLER", example = "DISPONIBLE")
    private String estado;

    @ManyToOne(fetch = FetchType.EAGER)
    @JoinColumn(name = "sucursal_id", nullable = false)
    @NotNull(message = "Debe asignar una sucursal")
    @Schema(description = "Sucursal donde se encuentra estacionado el vehículo")
    private Sucursal sucursal;
}