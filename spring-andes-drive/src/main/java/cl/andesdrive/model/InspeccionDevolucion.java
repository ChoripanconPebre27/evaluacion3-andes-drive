package cl.andesdrive.model;

import io.swagger.v3.oas.annotations.media.Schema;
import jakarta.persistence.*;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import lombok.*;

@Entity
@Table(name = "inspecciones_devolucion")
@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
@Schema(description = "Acta técnica registrada al devolver un vehículo arrendado")
public class InspeccionDevolucion {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Schema(description = "ID de la inspección", example = "1", accessMode = Schema.AccessMode.READ_ONLY)
    private Long id;

    @NotBlank(message = "La fecha de entrega real es obligatoria")
    @Schema(description = "Fecha efectiva en que se recibió el auto", example = "2026-12-10")
    private String fechaEntregaReal;

    @NotNull(message = "El kilometraje final es obligatorio")
    @Min(value = 0, message = "El kilometraje no puede ser negativo")
    @Schema(description = "Kilometraje registrado en el odómetro al devolver", example = "15420")
    private Integer kilometrajeFinal;

    @Schema(description = "Notas sobre estado de carrocería, combustible o limpieza", example = "Estanque lleno, sin rayones.")
    private String observaciones;

    @NotNull(message = "El monto de multa es obligatorio (ingrese 0 si no hay cargos)")
    @Min(value = 0, message = "La multa no puede ser negativa")
    @Schema(description = "Cargo extra por atraso, combustible faltante o daños", example = "0.0")
    private Double multaAtrasoODanos;

    @OneToOne(fetch = FetchType.EAGER)
    @JoinColumn(name = "arriendo_id", nullable = false, unique = true)
    @NotNull(message = "Debe asociar un contrato de arriendo")
    @Schema(description = "Contrato de arriendo que se está cerrando")
    private Arriendo arriendo;
}