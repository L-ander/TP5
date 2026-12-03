$(document).ready(function() {
    $.post('app/controllers/ReportesAjaxController.php', { action: 'cargarFiltros' }, function(res) {
        if (res.success) {
            var filtros = res.data;
            $('#id_cliente').append(filtros.clientes.map(function(cliente) {
                return `<option value="${cliente.id}">${escaparHtmlReporte(cliente.nombre)} ${escaparHtmlReporte(cliente.apellido)}</option>`;
            }));
            $('#id_vendedor').append(filtros.vendedores.map(function(vendedor) {
                return `<option value="${vendedor.id}">${escaparHtmlReporte(vendedor.nombre)} ${escaparHtmlReporte(vendedor.apellido)}</option>`;
            }));
            $('#id_producto').append(filtros.productos.map(function(producto) {
                var nombre = formatearProductoReporte(producto.nombre, producto.presentacion, producto.medida);
                return `<option value="${producto.id}">${escaparHtmlReporte(nombre)}</option>`;
            }));
            if ($.fn.selectpicker) $('.show-tick').selectpicker('refresh');
        }
    }, 'json').fail(function(xhr) {
        console.error('Error al cargar filtros de reportes:', xhr.responseText);
        mostrarErrorReporte('No se pudieron cargar los filtros del reporte.');
    });

    $('#tipo').on('change', function() {
        var esAgrupado = ['vendedor', 'fecha'].includes($(this).val());
        $('#id_producto').prop('disabled', esAgrupado);
        if (esAgrupado) $('#id_producto').val('');
        if ($.fn.selectpicker) $('#id_producto').selectpicker('refresh');
    });

    $('#btnBuscar').on('click', function() {
        var tipo = $('#tipo').val();
        var definicion = obtenerColumnasReporte(tipo);

        if ($.fn.DataTable.isDataTable('#tablaReportes')) {
            $('#tablaReportes').DataTable().destroy();
        }
        $('#tablaReportes tbody').empty();
        $('#cabeceraReporte').html('<tr>' + definicion.columnas.map(function(columna) {
            return '<th>' + columna.titulo + '</th>';
        }).join('') + '</tr>');

        $('#tablaReportes').DataTable({
            processing: true,
            serverSide: true,
            searching: true,
            ordering: true,
            responsive: true,
            pageLength: 10,
            lengthMenu: [5, 10, 25, 50],
            order: [[definicion.ordenInicial, definicion.direccionInicial]],
            ajax: {
                url: 'app/controllers/ReportesAjaxController.php',
                type: 'POST',
                data: function(parametros) {
                    parametros.action = 'generarServidor';
                    $('#formReportes').serializeArray().forEach(function(campo) {
                        parametros[campo.name] = campo.value;
                    });
                },
                error: function(xhr) {
                    console.error('Error al generar reporte:', xhr.responseText);
                    mostrarErrorReporte('No se pudo generar el reporte.');
                }
            },
            columns: definicion.columnas.map(function(columna) {
                return {
                    data: columna.campo,
                    render: function(valor, tipo, fila) {
                        if (tipo !== 'display') return valor;
                        if (columna.moneda) return '$' + Number(valor || 0).toFixed(2);
                        if (columna.campo === 'producto') {
                            valor = formatearProductoReporte(valor, fila.presentacion, fila.unidad);
                        }
                        return escaparHtmlReporte(valor == null || valor === '' ? '-' : valor);
                    }
                };
            }),
            language: {
                emptyTable: 'No se encontraron resultados',
                info: 'Mostrando _START_ a _END_ de _TOTAL_ registros',
                infoEmpty: 'Mostrando 0 a 0 de 0 registros',
                infoFiltered: '(filtrado de _MAX_ registros totales)',
                lengthMenu: 'Mostrar _MENU_ registros',
                loadingRecords: 'Cargando...',
                processing: 'Procesando...',
                search: 'Buscar:',
                zeroRecords: 'No se encontraron resultados',
                paginate: {
                    first: 'Primero',
                    last: 'Último',
                    next: 'Siguiente',
                    previous: 'Anterior'
                }
            }
        });
    });
});

function obtenerColumnasReporte(tipo) {
    var columnas;
    var ordenInicial = 0;
    var direccionInicial = 'asc';

    if (tipo === 'cliente') {
        columnas = [
            { titulo: 'CLIENTE', campo: 'cliente' },
            { titulo: 'FACTURA', campo: 'factura' },
            { titulo: 'FECHA', campo: 'fecha' },
            { titulo: 'PRODUCTO', campo: 'producto' },
            { titulo: 'VENDEDOR', campo: 'vendedor' },
            { titulo: 'NETO', campo: 'neto', moneda: true }
        ];
    } else if (tipo === 'articulo') {
        columnas = [
            { titulo: 'ARTÍCULO', campo: 'producto' },
            { titulo: 'FACTURA', campo: 'factura' },
            { titulo: 'FECHA', campo: 'fecha' },
            { titulo: 'VENDEDOR', campo: 'vendedor' },
            { titulo: 'CLIENTE', campo: 'cliente' },
            { titulo: 'CANTIDAD', campo: 'cantidad' },
            { titulo: 'UNIDAD', campo: 'unidad' },
            { titulo: 'PRECIO', campo: 'precio', moneda: true },
            { titulo: 'NETO', campo: 'neto', moneda: true }
        ];
    } else {
        columnas = [
            { titulo: 'VENDEDOR', campo: 'vendedor' },
            { titulo: 'FACTURA', campo: 'factura' },
            { titulo: 'FECHA', campo: 'fecha' },
            { titulo: 'CLIENTE', campo: 'cliente' },
            { titulo: 'NETO', campo: 'neto', moneda: true }
        ];
        if (tipo === 'fecha') {
            ordenInicial = 2;
        }
    }

    return {
        columnas: columnas,
        ordenInicial: ordenInicial,
        direccionInicial: direccionInicial
    };
}

function formatearProductoReporte(nombre, presentacion, medida) {
    var detalles = [presentacion, medida].map(function(valor) {
        return valor == null ? '' : String(valor).trim();
    }).filter(Boolean);
    var etiqueta = nombre == null || String(nombre).trim() === '' ? '-' : String(nombre);
    return detalles.length ? etiqueta + ' (' + detalles.join(' ') + ')' : etiqueta;
}

function escaparHtmlReporte(valor) {
    return $('<div>').text(String(valor)).html();
}

function mostrarErrorReporte(mensaje) {
    if (window.Swal) {
        Swal.fire({ icon: 'error', title: 'Error', text: mensaje });
    } else {
        window.alert(mensaje);
    }
}
