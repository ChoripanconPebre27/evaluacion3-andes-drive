package cl.andesdrive.model;

import io.swagger.v3.oas.annotations.media.Schema;
import jakarta.persistence.*;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotNull;
import lombok.*;

import java.time.LocalDate;

@Entity
@Table(name = "arriendos")
@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
@Schema(description = "Contrato de arriendo de un vehículo por una cantidad determinada de días")
public class Arriendo {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Schema(description = "ID único del arriendo", example = "1", accessMode = Schema.AccessMode.READ_ONLY)
    private Long id;

    @Schema(description = "Fecha de retiro del vehículo (si no se envía, asume la fecha actual)", example = "2026-12-05")
    private LocalDate fechaInicio;

    @Schema(description = "Fecha pactada de devolución", example = "2026-12-10")
    private LocalDate fechaFin;

    @NotNull(message = "Los días de arriendo son obligatorios")
    @Min(value = 1, message = "El arriendo mínimo es de 1 día")
    @Schema(description = "Cantidad de días contratados", example = "5")
    private Integer diasArriendo;

    @Schema(description = "Monto total calculado (diasArriendo * tarifaDiaria + multas si aplica)", example = "275000.0", accessMode = Schema.AccessMode.READ_ONLY)
    private Double montoTotal;

    @Schema(description = "Estado del contrato: ACTIVO o FINALIZADO", example = "ACTIVO", accessMode = Schema.AccessMode.READ_ONLY)
    private String estado;

    @ManyToOne(fetch = FetchType.EAGER)
    @JoinColumn(name = "vehiculo_id", nullable = false)
    @NotNull(message = "Debe seleccionar un vehículo")
    @Schema(description = "Vehículo arrendado")
    private Vehiculo vehiculo;

    @ManyToOne(fetch = FetchType.EAGER)
    @JoinColumn(name = "cliente_id", nullable = false)
    @NotNull(message = "Debe seleccionar un cliente")
    @Schema(description = "Cliente que firma el contrato")
    private Cliente cliente;
}