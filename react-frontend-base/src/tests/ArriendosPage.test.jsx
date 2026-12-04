import { fireEvent, render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { arriendoService, clienteService, vehiculoService } from '../api/entidadService';
import ArriendosPage from '../pages/ArriendosPage';

// El mock tiene EXACTAMENTE lo que la página importa y llama.
vi.mock('../api/entidadService', () => ({
  arriendoService: {
    listar: vi.fn(),
    crear: vi.fn(),
  },
  clienteService: {
    listar: vi.fn(),
  },
  vehiculoService: {
    listar: vi.fn(),
  },
}));

// Se usa el mismo formateador que la página, así el test no depende de cómo escribe Node los pesos.
const pesos = new Intl.NumberFormat('es-CL', { style: 'currency', currency: 'CLP' });
const norm = (texto) => texto.replace(/\s+/g, ' ');

// Forma real de /api/v1/clientes según Swagger
const cliente = {
  id: 1,
  nombreCompleto: 'Juan Pérez',
  licenciaConducir: 'LIC-12345678',
  email: 'juan@correo.cl',
  telefono: '+56911112222',
};

const vehiculoDisponible = {
  id: 1,
  patente: 'ABCD12',
  marca: 'Toyota',
  modelo: 'Hilux',
  tarifaDiaria: 35000,
  estado: 'DISPONIBLE',
};

const arriendoActivo = {
  id: 1,
  cliente,
  vehiculo: vehiculoDisponible,
  fechaInicio: '2026-12-10',
  fechaFin: '2026-12-12',
  diasArriendo: 2,
  montoTotal: 70000,
  estado: 'ACTIVO',
};

const escribirFechas = (inicio, fin) => {
  fireEvent.change(screen.getByLabelText('Fecha Inicio'), { target: { value: inicio } });
  fireEvent.change(screen.getByLabelText('Fecha Fin'), { target: { value: fin } });
};

const elegirConductorYVehiculo = async (user) => {
  await screen.findByRole('option', { name: /Juan Pérez/ });
  await screen.findByRole('option', { name: /ABCD12/ });
  await user.selectOptions(screen.getByLabelText('Conductor'), '1');
  await user.selectOptions(screen.getByLabelText('Vehículo'), '1');
};

describe('ArriendosPage', () => {
  beforeEach(() => {
    vi.resetAllMocks();
    // cargarDatos corre más de una vez (al cargar y tras crear): por eso sin "Once".
    arriendoService.listar.mockResolvedValue([]);
    clienteService.listar.mockResolvedValue([cliente]);
    vehiculoService.listar.mockResolvedValue([vehiculoDisponible]);
  });

  it('renderiza los arriendos con conductor, vehículo, fechas, días, total y estado', async () => {
    arriendoService.listar.mockResolvedValueOnce([arriendoActivo]);

    render(<ArriendosPage />);

    const tabla = await screen.findByRole('table');
    expect(await within(tabla).findByText('Juan Pérez')).toBeInTheDocument();
    expect(within(tabla).getByText('ABCD12')).toBeInTheDocument();
    expect(within(tabla).getByText('2026-12-10')).toBeInTheDocument();
    expect(within(tabla).getByText('2026-12-12')).toBeInTheDocument();
    expect(within(tabla).getByText('2')).toBeInTheDocument();
    expect(within(tabla).getByText(norm(pesos.format(70000)))).toBeInTheDocument();
    expect(within(tabla).getByText('ACTIVO')).toBeInTheDocument();
  });

  it('calcula los días y el total estimado mientras se completa el formulario', async () => {
    const user = userEvent.setup();

    render(<ArriendosPage />);

    await elegirConductorYVehiculo(user);
    escribirFechas('2026-12-10', '2026-12-12');

    const resumen = screen.getByText(/Total estimado/);
    expect(resumen).toHaveTextContent('Días: 2');
    expect(resumen).toHaveTextContent(norm(pesos.format(70000))); // 35000 x 2 días
  });

  it('crea un contrato enviando diasArriendo y cliente/vehiculo como objetos anidados', async () => {
    const user = userEvent.setup();
    arriendoService.listar.mockResolvedValueOnce([]).mockResolvedValueOnce([arriendoActivo]);
    arriendoService.crear.mockResolvedValueOnce({ id: 1 });

    render(<ArriendosPage />);

    await elegirConductorYVehiculo(user);
    escribirFechas('2026-12-10', '2026-12-12');
    await user.click(screen.getByRole('button', { name: /Generar Contrato/i }));

    await waitFor(() => {
      expect(arriendoService.crear).toHaveBeenCalledWith({
        fechaInicio: '2026-12-10',
        fechaFin: '2026-12-12',
        diasArriendo: 2,
        cliente: { id: 1 },
        vehiculo: { id: 1 },
      });
    });

    const tabla = await screen.findByRole('table');
    expect(await within(tabla).findByText('ACTIVO')).toBeInTheDocument();
  });

  it('refleja el estado ARRENDADO del vehículo tras crear el contrato (Hito 3)', async () => {
    const user = userEvent.setup();
    arriendoService.listar.mockResolvedValueOnce([]).mockResolvedValueOnce([arriendoActivo]);
    vehiculoService.listar
      .mockResolvedValueOnce([vehiculoDisponible])
      .mockResolvedValueOnce([{ ...vehiculoDisponible, estado: 'ARRENDADO' }]);
    arriendoService.crear.mockResolvedValueOnce({ id: 1 });

    render(<ArriendosPage />);

    await elegirConductorYVehiculo(user);
    escribirFechas('2026-12-10', '2026-12-12');
    await user.click(screen.getByRole('button', { name: /Generar Contrato/i }));

    // Tras crear, cargarDatos vuelve a pedir los vehículos y el estado cambia en pantalla
    expect(await screen.findByRole('option', { name: /\[ARRENDADO\]/ })).toBeInTheDocument();
  });

  it('valida en el frontend que la fecha de fin sea posterior a la de inicio', async () => {
    const user = userEvent.setup();

    render(<ArriendosPage />);

    await elegirConductorYVehiculo(user);
    escribirFechas('2026-12-12', '2026-12-10'); // fin antes que inicio
    await user.click(screen.getByRole('button', { name: /Generar Contrato/i }));

    expect(await screen.findByRole('alert')).toHaveTextContent('posterior a la fecha de inicio');
    expect(arriendoService.crear).not.toHaveBeenCalled();
  });

  it('muestra alerta cuando el backend rechaza porque el vehículo ya está arrendado (Hito 4)', async () => {
    const user = userEvent.setup();
    arriendoService.crear.mockRejectedValueOnce(
      new Error('El vehículo ABCD12 ya se encuentra arrendado.')
    );

    render(<ArriendosPage />);

    await elegirConductorYVehiculo(user);
    escribirFechas('2026-12-10', '2026-12-12');
    await user.click(screen.getByRole('button', { name: /Generar Contrato/i }));

    expect(await screen.findByRole('alert')).toHaveTextContent('ya se encuentra arrendado');
  });
});
