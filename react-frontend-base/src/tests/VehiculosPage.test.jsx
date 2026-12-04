import { render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { sucursalService, vehiculoService } from '../api/entidadService';
import VehiculosPage from '../pages/VehiculosPage';

// El mock tiene EXACTAMENTE lo que la página importa y llama.
// AndesDrive no tiene PATCH: el cambio de estado usa "actualizar" (PUT).
vi.mock('../api/entidadService', () => ({
  vehiculoService: {
    listar: vi.fn(),
    crear: vi.fn(),
    actualizar: vi.fn(),
  },
  sucursalService: {
    listar: vi.fn(),
  },
}));

const sucursal = { id: 1, nombre: 'Sucursal Centro' };

const vehiculoDisponible = {
  id: 1,
  patente: 'ABCD12',
  marca: 'Toyota',
  modelo: 'Hilux',
  anio: 2024,
  tarifaDiaria: 35000,
  estado: 'DISPONIBLE',
  sucursal,
};

// Rellena el formulario de alta (los labels están asociados con controlId)
const llenarFormulario = async (user, patente = 'XYZW99') => {
  await user.type(screen.getByLabelText('Patente'), patente);
  await user.type(screen.getByLabelText('Marca'), 'Kia');
  await user.type(screen.getByLabelText('Modelo'), 'Rio');
  await user.selectOptions(screen.getByLabelText('Sucursal'), '1');
};

describe('VehiculosPage', () => {
  beforeEach(() => {
    vi.resetAllMocks();
    // cargarDatos corre más de una vez (al cargar y tras cada acción): por eso sin "Once".
    vehiculoService.listar.mockResolvedValue([]);
    sucursalService.listar.mockResolvedValue([sucursal]);
  });

  it('renderiza los vehículos con marca, modelo, tarifa, sucursal y estado', async () => {
    vehiculoService.listar.mockResolvedValueOnce([vehiculoDisponible]);

    render(<VehiculosPage />);

    const tabla = await screen.findByRole('table');
    expect(await within(tabla).findByText('ABCD12')).toBeInTheDocument();
    expect(within(tabla).getByText('Toyota Hilux')).toBeInTheDocument();
    expect(within(tabla).getByText('$35000')).toBeInTheDocument();
    expect(within(tabla).getByText('Sucursal Centro')).toBeInTheDocument();
    expect(within(tabla).getByText('DISPONIBLE')).toBeInTheDocument();
  });

  it('crea un vehículo enviando números como Number y la sucursal como objeto anidado', async () => {
    const user = userEvent.setup();
    vehiculoService.listar
      .mockResolvedValueOnce([])
      .mockResolvedValueOnce([
        { ...vehiculoDisponible, id: 2, patente: 'XYZW99', marca: 'Kia', modelo: 'Rio' },
      ]);
    vehiculoService.crear.mockResolvedValueOnce({ id: 2 });

    render(<VehiculosPage />);

    // Esperar a que el desplegable tenga sus opciones antes de elegir
    await screen.findByRole('option', { name: 'Sucursal Centro' });

    await llenarFormulario(user);
    await user.clear(screen.getByLabelText('Año'));
    await user.type(screen.getByLabelText('Año'), '2022');
    await user.click(screen.getByRole('button', { name: /Registrar Vehículo/i }));

    await waitFor(() => {
      expect(vehiculoService.crear).toHaveBeenCalledWith({
        patente: 'XYZW99',
        marca: 'Kia',
        modelo: 'Rio',
        anio: 2022, // número, no texto
        tarifaDiaria: 35000, // valor por defecto, convertido a número
        estado: 'DISPONIBLE',
        sucursal: { id: 1 }, // objeto anidado
      });
    });

    const tabla = await screen.findByRole('table');
    expect(await within(tabla).findByText('XYZW99')).toBeInTheDocument();
  });

  it('traduce el error UNIQUE del backend a un mensaje legible de patente repetida', async () => {
    const user = userEvent.setup();
    vehiculoService.crear.mockRejectedValueOnce(
      new Error('could not execute statement [UNIQUE constraint failed: vehiculos.patente]')
    );

    render(<VehiculosPage />);

    await screen.findByRole('option', { name: 'Sucursal Centro' });
    await llenarFormulario(user, 'ABCD12');
    await user.click(screen.getByRole('button', { name: /Registrar Vehículo/i }));

    expect(await screen.findByRole('alert')).toHaveTextContent(
      'Ya existe un vehículo con la patente ABCD12'
    );
  });

  it('muestra tal cual cualquier otro error del backend', async () => {
    const user = userEvent.setup();
    vehiculoService.crear.mockRejectedValueOnce(new Error('marca: La marca es obligatoria'));

    render(<VehiculosPage />);

    await screen.findByRole('option', { name: 'Sucursal Centro' });
    await llenarFormulario(user);
    await user.click(screen.getByRole('button', { name: /Registrar Vehículo/i }));

    expect(await screen.findByRole('alert')).toHaveTextContent('La marca es obligatoria');
  });

  it('cambia un vehículo DISPONIBLE a TALLER enviando el vehículo completo con PUT', async () => {
    const user = userEvent.setup();
    vehiculoService.listar
      .mockResolvedValueOnce([vehiculoDisponible])
      .mockResolvedValueOnce([{ ...vehiculoDisponible, estado: 'TALLER' }]);
    vehiculoService.actualizar.mockResolvedValueOnce({});

    render(<VehiculosPage />);

    await user.click(await screen.findByRole('button', { name: /Cambiar Estado/i }));

    await waitFor(() => {
      expect(vehiculoService.actualizar).toHaveBeenCalledWith(1, {
        patente: 'ABCD12',
        marca: 'Toyota',
        modelo: 'Hilux',
        anio: 2024,
        tarifaDiaria: 35000,
        estado: 'TALLER',
        sucursal: { id: 1 },
      });
    });

    const tabla = await screen.findByRole('table');
    expect(await within(tabla).findByText('TALLER')).toBeInTheDocument();
  });

  it('cambia un vehículo en TALLER de vuelta a DISPONIBLE', async () => {
    const user = userEvent.setup();
    vehiculoService.listar
      .mockResolvedValueOnce([{ ...vehiculoDisponible, estado: 'TALLER' }])
      .mockResolvedValueOnce([vehiculoDisponible]);
    vehiculoService.actualizar.mockResolvedValueOnce({});

    render(<VehiculosPage />);

    await user.click(await screen.findByRole('button', { name: /Cambiar Estado/i }));

    await waitFor(() => {
      expect(vehiculoService.actualizar).toHaveBeenCalledWith(
        1,
        expect.objectContaining({ estado: 'DISPONIBLE' })
      );
    });
  });

  it('no muestra el botón de cambiar estado en un vehículo ARRENDADO', async () => {
    vehiculoService.listar.mockResolvedValueOnce([{ ...vehiculoDisponible, estado: 'ARRENDADO' }]);

    render(<VehiculosPage />);

    const tabla = await screen.findByRole('table');
    expect(await within(tabla).findByText('ARRENDADO')).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: /Cambiar Estado/i })).not.toBeInTheDocument();
  });
});
