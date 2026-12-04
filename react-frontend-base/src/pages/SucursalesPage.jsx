import { useEffect, useState } from 'react';

import { Alert, Button, Card, Col, Form, Row, Spinner, Table } from 'react-bootstrap';

import { sucursalService, vehiculoService } from '../api/entidadService';
import AlertaError from '../components/AlertaError';

const FORMULARIO_VACIO = { nombre: '', ciudad: '', direccion: '', telefono: '' };

export default function SucursalesPage() {
  const [sucursales, setSucursales] = useState([]);
  const [cargando, setCargando] = useState(true);
  const [guardando, setGuardando] = useState(false);
  const [error, setError] = useState('');
  const [exito, setExito] = useState('');
  const [formulario, setFormulario] = useState(FORMULARIO_VACIO);

  const cargarSucursales = async () => {
    try {
      setCargando(true);
      const data = await sucursalService.listar();
      setSucursales(data);
    } catch (err) {
      setError(err.message);
    } finally {
      setCargando(false);
    }
  };

  useEffect(() => {
    cargarSucursales();
  }, []);

  const handleChange = (e) => {
    setFormulario({ ...formulario, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setExito('');
    try {
      setGuardando(true);
      const payload = Object.fromEntries(
        Object.entries(formulario).map(([campo, valor]) => [campo, valor.trim()])
      );
      const creada = await sucursalService.crear(payload);
      setFormulario(FORMULARIO_VACIO);
      setExito(`Sucursal "${creada.nombre}" registrada.`);
      await cargarSucursales();
    } catch (err) {
      setError(err.message);
    } finally {
      setGuardando(false);
    }
  };

  const handleEliminar = async (sucursal) => {
    setError('');
    setExito('');
    try {
      // El backend (SQLite) no aplica llaves foráneas: si se elimina una sucursal con
      // vehículos, GET /vehiculos queda respondiendo 400. Por eso se bloquea aquí.
      const vehiculos = (await vehiculoService.listar()).filter(
        (v) => v.sucursal?.id === sucursal.id
      );
      if (vehiculos.length > 0) {
        setError(
          `No se puede eliminar "${sucursal.nombre}": tiene ${vehiculos.length} vehículo(s) asignado(s).`
        );
        return;
      }
      await sucursalService.eliminar(sucursal.id);
      setExito(`Sucursal "${sucursal.nombre}" eliminada.`);
      await cargarSucursales();
    } catch (err) {
      setError(err.message);
    }
  };

  return (
    <div>
      <h2 className="mb-3">Gestión de Sucursales</h2>
      <AlertaError mensaje={error} onClose={() => setError('')} />
      {exito && (
        <Alert variant="success" dismissible onClose={() => setExito('')}>
          {exito}
        </Alert>
      )}

      <Row className="g-4">
        <Col md={4}>
          <Card className="shadow-sm">
            <Card.Header as="h5">Nueva Sucursal</Card.Header>
            <Card.Body>
              <Form onSubmit={handleSubmit}>
                <Form.Group className="mb-2">
                  <Form.Label htmlFor="nombre">Nombre</Form.Label>
                  <Form.Control
                    id="nombre"
                    name="nombre"
                    value={formulario.nombre}
                    onChange={handleChange}
                    placeholder="Ej: AndesDrive Concepción"
                  />
                </Form.Group>

                <Form.Group className="mb-2">
                  <Form.Label htmlFor="ciudad">Ciudad</Form.Label>
                  <Form.Control
                    id="ciudad"
                    name="ciudad"
                    value={formulario.ciudad}
                    onChange={handleChange}
                    placeholder="Ej: Concepción"
                  />
                </Form.Group>

                <Form.Group className="mb-2">
                  <Form.Label htmlFor="direccion">Dirección</Form.Label>
                  <Form.Control
                    id="direccion"
                    name="direccion"
                    value={formulario.direccion}
                    onChange={handleChange}
                    placeholder="Ej: Av. O'Higgins 1200"
                  />
                </Form.Group>

                <Form.Group className="mb-3">
                  <Form.Label htmlFor="telefono">Teléfono</Form.Label>
                  <Form.Control
                    id="telefono"
                    name="telefono"
                    value={formulario.telefono}
                    onChange={handleChange}
                    placeholder="Ej: +56412345678"
                  />
                </Form.Group>

                <Button type="submit" variant="success" className="w-100" disabled={guardando}>
                  {guardando ? 'Guardando...' : 'Guardar Sucursal'}
                </Button>
              </Form>
            </Card.Body>
          </Card>
        </Col>

        <Col md={8}>
          <Card className="shadow-sm">
            <Card.Header as="h5">Sucursales Registradas</Card.Header>
            <Card.Body>
              {cargando ? (
                <div className="text-center py-4">
                  <Spinner animation="border" role="status" />
                </div>
              ) : (
                <Table striped bordered hover responsive>
                  <thead>
                    <tr>
                      <th>ID</th>
                      <th>Nombre</th>
                      <th>Ciudad</th>
                      <th>Dirección</th>
                      <th>Teléfono</th>
                      <th>Acciones</th>
                    </tr>
                  </thead>
                  <tbody>
                    {sucursales.length === 0 ? (
                      <tr>
                        <td colSpan="6" className="text-center text-muted">
                          No hay sucursales registradas.
                        </td>
                      </tr>
                    ) : (
                      sucursales.map((sucursal) => (
                        <tr key={sucursal.id}>
                          <td>{sucursal.id}</td>
                          <td>{sucursal.nombre}</td>
                          <td>{sucursal.ciudad}</td>
                          <td>{sucursal.direccion}</td>
                          <td>{sucursal.telefono}</td>
                          <td>
                            <Button
                              variant="outline-danger"
                              size="sm"
                              onClick={() => handleEliminar(sucursal)}
                            >
                              Eliminar
                            </Button>
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </Table>
              )}
            </Card.Body>
          </Card>
        </Col>
      </Row>
    </div>
  );
}
