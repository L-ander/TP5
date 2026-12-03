var pedidos = [];
var productosDisponibles = [];
var detallePedido = [];
var miTabla;

$(function() {
    miTabla = $('#tablaPedidos').DataTable({
        processing: true,
        serverSide: true,
        ajax: {
            url: 'app/controllers/PedidoController.php',
            type: 'POST',
            data: function(parametros) {
                parametros.action = 'ordenes';
            },
            dataSrc: function(respuesta) {
                pedidos = Array.isArray(respuesta.data) ? respuesta.data : [];
                return pedidos;
            },
            error: function(xhr) {
                pedidos = [];
                mostrarErrorAjax(xhr, 'No se pudieron cargar los pedidos.');
            }
        },
        columns: [
            { data: 'id' },
            { data: 'cliente' },
            { data: 'vendedor' },
            { data: 'fecha' },
            { data: 'productos' },
            {
                data: 'total',
                render: function(valor) {
                    return '$' + Number(valor).toFixed(2);
                }
            },
            { data: 'estatus' },
            {
                data: null,
                orderable: false,
                searchable: false,
                render: function(pedido) {
                    var id = escaparHtml(pedido.id);
                    var opciones =
                        '<button type="button" class="btn bg-blue btn-circle waves-effect waves-circle waves-float js-ver-pedido" title="Ver pedido" data-id="' + id + '">' +
                            '<i class="material-icons">visibility</i></button>';

                    if (Number(pedido.id_estatus) === 1) {
                        opciones +=
                            ' <button type="button" class="btn bg-green btn-circle waves-effect waves-circle waves-float js-cambiar-estatus-pedido" title="Cambiar estatus" data-id="' + id + '">' +
                                '<i class="material-icons">sync_alt</i></button> ' +
                            '<button type="button" class="btn bg-deep-orange btn-circle waves-effect waves-circle waves-float js-editar-pedido" title="Editar pedido" data-id="' + id + '">' +
                                '<i class="material-icons">mode_edit</i></button> ' +
                            '<button type="button" class="btn bg-red btn-circle waves-effect waves-circle waves-float js-eliminar-pedido" title="Eliminar pedido" data-id="' + id + '">' +
                                '<i class="material-icons">delete</i></button>';
                    }

                    return '<div class="d-flex gap-2">' + opciones + '</div>';
                }
            }
        ],
        order: [[0, 'desc']],
        lengthMenu: [10, 25, 50, 100],
        language: {
            emptyTable: 'No hay pedidos registrados.',
            info: 'Mostrando _START_ a _END_ de _TOTAL_ pedidos',
            infoEmpty: 'Mostrando 0 a 0 de 0 pedidos',
            infoFiltered: '(filtrado de _MAX_ pedidos en total)',
            lengthMenu: 'Mostrar _MENU_ pedidos',
            loadingRecords: 'Cargando...',
            processing: 'Procesando...',
            search: 'Buscar:',
            zeroRecords: 'No se encontraron pedidos coincidentes',
            paginate: {
                first: 'Primero',
                last: 'Último',
                next: 'Siguiente',
                previous: 'Anterior'
            }
        }
    });

    $('#btnNuevoPedido').on('click', nuevoPedido);
    $('#btnAgregarItem').on('click', function() {
        var productoValido = $('#buscar_producto').valid();
        var cantidadValida = $('#cantidad').valid();

        if (productoValido && !$('#id_producto').val()) {
            Validaciones.mostrarErrorPedido('id_producto', 'Selecciona un producto de las sugerencias.');
            return;
        }

        if (productoValido && cantidadValida) {
            agregarItem();
        }
    });

    $('#tablaPedidos').on('click', '.js-editar-pedido', function() {
        editarPedido($(this).data('id'));
    });
    $('#tablaPedidos').on('click', '.js-ver-pedido', function() {
        visualizarPedido($(this).data('id'));
    });
    $('#tablaPedidos').on('click', '.js-eliminar-pedido', function() {
        eliminarPedido($(this).data('id'));
    });
    $('#tablaPedidos').on('click', '.js-cambiar-estatus-pedido', function() {
        cambiarEstatusPedido($(this).data('id'));
    });
    $('#tablaDetallePedido').on('click', '.js-eliminar-item', function() {
        eliminarItem($(this).data('index'));
    });
});

function escaparHtml(valor) {
    return $('<div>').text(valor === null || valor === undefined ? '' : valor).html();
}

function mostrarToastPedido(icon, mensaje) {
    $.toast({
        heading: icon === 'success' ? 'Éxito' : 'Error',
        text: mensaje,
        showHideTransition: 'slide',
        icon: icon,
        position: 'top-right',
        bgColor: icon === 'success' ? '#6ad86a' : '#e74d4d',
        textColor: '#ffffff'
    });
}

function mostrarToastErrorPedido(mensaje) {
    mostrarToastPedido('error', mensaje || 'No se pudo completar la operación.');
}

function mostrarErrorAjax(xhr, mensaje) {
    var respuesta = xhr.responseJSON || {};
    mostrarToastErrorPedido(respuesta.message || mensaje);
}

function limpiarBusquedaCatalogosPedido() {
    $('#formPedido .buscar-catalogo-pedido').each(function() {
        var $input = $(this);
        $input.data('solicitud', ($input.data('solicitud') || 0) + 1);
        clearTimeout($input.data('temporizador'));
        $input.removeData('catalogo resultados');
        $('#' + $input.attr('list')).empty();
    });
    productosDisponibles = [];
    $('#precio_unitario').val('');
}

$(document).on('input change', '.buscar-catalogo-pedido', function() {
    var $input = $(this);
    var texto = $.trim($input.val());
    var $hidden = $($input.data('hidden'));
    var $datalist = $('#' + $input.attr('list'));
    var catalogo = $input.data('catalogo') || {};
    var solicitud = ($input.data('solicitud') || 0) + 1;
    var seleccionado = catalogo[texto.toLowerCase()];

    $input.data('solicitud', solicitud);
    clearTimeout($input.data('temporizador'));
    $hidden.val(seleccionado ? seleccionado.id : '');

    if ($input.data('tipo') === 'producto') {
        productosDisponibles = $input.data('resultados') || [];
        actualizarPrecio();
    }

    if (!texto) {
        $input.data('catalogo', {});
        $input.data('resultados', []);
        $datalist.empty();
        return;
    }

    $input.data('temporizador', setTimeout(function() {
        $.ajax({
            url: 'app/controllers/PedidoController.php',
            type: 'POST',
            dataType: 'json',
            data: { action: 'buscarCatalogo', tipo: $input.data('tipo'), texto: texto }
        }).done(function(respuesta) {
            if ($input.data('solicitud') !== solicitud) return;
            if (!respuesta.success) {
                console.error('Error al buscar en el catálogo:', respuesta.message);
                return;
            }

            catalogo = {};
            $datalist.empty();
            $.each(respuesta.datos, function(_, item) {
                catalogo[$.trim(item.texto).toLowerCase()] = item;
                $('<option>').val(item.texto).appendTo($datalist);
            });
            $input.data('catalogo', catalogo);
            $input.data('resultados', respuesta.datos);
            seleccionado = catalogo[$.trim($input.val()).toLowerCase()];
            $hidden.val(seleccionado ? seleccionado.id : '');

            if ($input.data('tipo') === 'producto') {
                productosDisponibles = respuesta.datos;
                actualizarPrecio();
            }
        }).fail(function(xhr, textStatus, errorThrown) {
            if ($input.data('solicitud') === solicitud) {
                console.error('AJAX error buscarCatalogo:', textStatus, errorThrown);
            }
        });
    }, 250));
});

// -------------------------------------------------------------------------------------------------
// listar
// -------------------------------------------------------------------------------------------------
function listarPedidos() {
    if (miTabla) {
        miTabla.ajax.reload(null, false);
    }
}

// -------------------------------------------------------------------------------------------------
// crear
// -------------------------------------------------------------------------------------------------
function nuevoPedido() {
    $('#formPedido')[0].reset();
    limpiarBusquedaCatalogosPedido();
    $('#formPedido').validate().resetForm();
    Validaciones.configurarProductoPedidoRequerido(true);
    $('#id_pedido').val('');
    $('#id_estatus').val('1');
    var hoy = new Date();
    var fecha = hoy.getFullYear() + '-' +
        String(hoy.getMonth() + 1).padStart(2, '0') + '-' +
        String(hoy.getDate()).padStart(2, '0');
    $('#fecha').val(fecha);
    detallePedido = [];
    $('#tituloFormularioPedido').text('Nuevo pedido');
    $('#precio_unitario').val('');
    mostrarDetalle();
    $('#modalPedido').modal('show');
}

// -------------------------------------------------------------------------------------------------
// modificar
// -------------------------------------------------------------------------------------------------
function editarPedido(id) {
    var pedido = pedidos.find(function(item) {
        return String(item.id) === String(id);
    });

    if (!pedido) {
        mostrarToastErrorPedido('No se encontró el pedido seleccionado. Actualiza la lista e inténtalo nuevamente.');
        return;
    }

    $('#formPedido')[0].reset();
    limpiarBusquedaCatalogosPedido();
    $('#formPedido').validate().resetForm();
    Validaciones.configurarProductoPedidoRequerido(false);
    $('#id_pedido').val(pedido.id);
    $('#id_cliente').val(pedido.id_cliente);
    $('#buscar_cliente').val(pedido.cliente_completo || pedido.cliente || '');
    $('#id_vendedor').val(pedido.id_vendedor);
    $('#buscar_vendedor').val(pedido.vendedor_completo || pedido.vendedor || '');
    $('#fecha').val(pedido.fecha);
    $('#id_estatus').val(pedido.id_estatus);
    $('#tituloFormularioPedido').text('Editar pedido');
    detallePedido = [];
    mostrarDetalle();
    $('#modalPedido').modal('show');

    $.ajax({
        url: 'app/controllers/PedidoController.php',
        type: 'POST',
        dataType: 'json',
        data: { action: 'detalle', id_pedido: id }
    }).done(function(respuesta) {
        if (!respuesta.success) {
            mostrarToastErrorPedido(respuesta.message || 'No se pudo cargar el detalle del pedido.');
            return;
        }

        detallePedido = [];
        respuesta.data.forEach(function(item) {
            var nombre = item.producto;
            if (item.presentacion || item.medida) {
                nombre += ' (' + [item.presentacion, item.medida].filter(Boolean).join(' ') + ')';
            }
            sumarProductoDetalle({
                id_producto: item.id_producto,
                cantidad: Number(item.cantidad),
                precio_unitario: Number(item.precio_unitario),
                nombre: nombre
            });
        });
        mostrarDetalle();
    }).fail(function(xhr) {
        mostrarErrorAjax(xhr, 'No se pudo cargar el detalle del pedido.');
    });
}

// -------------------------------------------------------------------------------------------------
// gestionar detalle
// -------------------------------------------------------------------------------------------------
function actualizarPrecio() {
    var producto = productosDisponibles.find(function(item) {
        return String(item.id) === String($('#id_producto').val());
    });
    $('#precio_unitario').val(producto ? producto.precio : '');
}

function agregarItem() {
    var idProducto = $('#id_producto').val();
    var cantidad = Number($('#cantidad').val());
    var producto = productosDisponibles.find(function(item) {
        return String(item.id) === String(idProducto);
    });

    if (!producto) {
        Validaciones.mostrarErrorPedido('id_producto', Validaciones.mensajes.pedido.productoInvalido);
        return;
    }

    var nombre = producto.nombre;
    if (producto.presentacion || producto.medida) {
        nombre += ' (' + [producto.presentacion, producto.medida].filter(Boolean).join(' ') + ')';
    }
    var productoDetalle = {
        id_producto: producto.id,
        cantidad: cantidad,
        precio_unitario: Number(producto.precio),
        nombre: nombre
    };

    if (!sumarProductoDetalle(productoDetalle)) {
        Validaciones.mostrarErrorPedido('cantidad', Validaciones.mensajes.pedido.cantidadAcumulada);
        return;
    }

    $('#cantidad').val('1');
    mostrarDetalle();
    mostrarToastPedido('success', 'Producto agregado al pedido.');
}

function sumarProductoDetalle(producto) {
    if (!Validaciones.validarCantidadPedido(producto.cantidad)) {
        return false;
    }

    var existente = detallePedido.find(function(item) {
        return String(item.id_producto) === String(producto.id_producto);
    });

    if (!existente) {
        detallePedido.push(producto);
        return true;
    }

    var cantidadTotal = existente.cantidad + producto.cantidad;
    if (!Validaciones.validarCantidadTotalPedido(existente.cantidad, producto.cantidad)) {
        return false;
    }

    var subtotal = existente.cantidad * existente.precio_unitario +
        producto.cantidad * producto.precio_unitario;
    existente.cantidad = cantidadTotal;
    existente.precio_unitario = subtotal / cantidadTotal;
    return true;
}

function mostrarDetalle() {
    if (!detallePedido.length) {
        $('#tablaDetallePedido').html('<tr><td colspan="5">Agrega productos al pedido.</td></tr>');
        return;
    }

    var filas = '';
    $.each(detallePedido, function(indice, item) {
        var subtotal = item.cantidad * item.precio_unitario;
        filas += '<tr>' +
            '<td>' + escaparHtml(item.nombre) + '</td>' +
            '<td>' + item.cantidad + '</td>' +
            '<td>$' + item.precio_unitario + '</td>' +
            '<td>$' + subtotal.toFixed(2) + '</td>' +
            '<td><button type="button" class="btn bg-red btn-circle waves-effect waves-circle waves-float js-eliminar-item" title="Eliminar producto" data-index="' + indice + '">' +
                '<i class="material-icons">delete</i></button></td>' +
            '</tr>';
    });
    $('#tablaDetallePedido').html(filas);
}

function eliminarItem(indice) {
    detallePedido.splice(indice, 1);
    mostrarDetalle();
}

// -------------------------------------------------------------------------------------------------
// guardar
// -------------------------------------------------------------------------------------------------
function guardarPedido() {
    if (!$('#id_cliente').val()) {
        Validaciones.mostrarErrorPedido('id_cliente', 'Selecciona un cliente de las sugerencias.');
        return;
    }
    if (!$('#id_vendedor').val()) {
        Validaciones.mostrarErrorPedido('id_vendedor', 'Selecciona un vendedor de las sugerencias.');
        return;
    }

    $('#btnGuardarPedido').prop('disabled', true);
    $.ajax({
        url: 'app/controllers/PedidoController.php',
        type: 'POST',
        dataType: 'json',
        data: {
            action: 'guardar',
            id: $('#id_pedido').val(),
            id_cliente: $('#id_cliente').val(),
            id_vendedor: $('#id_vendedor').val(),
            fecha: $('#fecha').val(),
            id_estatus: $('#id_estatus').val(),
            detalle: detallePedido
        }
    }).done(function(respuesta) {
        if (!respuesta.success) {
            mostrarToastErrorPedido(respuesta.message || 'No se pudo guardar el pedido.');
            return;
        }

        $('#modalPedido').modal('hide');
        listarPedidos();
        mostrarToastPedido('success', respuesta.message || 'Pedido guardado correctamente.');
    }).fail(function(xhr) {
        mostrarErrorAjax(xhr, 'No se pudo guardar el pedido.');
    }).always(function() {
        $('#btnGuardarPedido').prop('disabled', false);
    });
}

// -------------------------------------------------------------------------------------------------
// eliminar
// -------------------------------------------------------------------------------------------------
function eliminarPedido(id) {
    Swal.fire({
        title: '¿Eliminar este pedido?',
        text: 'Se eliminarán también los productos asociados. Esta acción no se puede deshacer.',
        icon: 'warning',
        showCancelButton: true,
        confirmButtonText: 'Sí, eliminar',
        cancelButtonText: 'Cancelar'
    }).then(function(resultado) {
        if (!resultado.isConfirmed) {
            return;
        }

        $.ajax({
            url: 'app/controllers/PedidoController.php',
            type: 'POST',
            dataType: 'json',
            data: { action: 'eliminar', id: id }
        }).done(function(respuesta) {
            if (!respuesta.success) {
                mostrarToastErrorPedido(respuesta.message || 'No se pudo eliminar el pedido.');
                return;
            }
            listarPedidos();
            mostrarToastPedido('success', respuesta.message || 'Pedido eliminado correctamente.');
        }).fail(function(xhr) {
            mostrarErrorAjax(xhr, 'No se pudo eliminar el pedido.');
        });
    });
}

// -------------------------------------------------------------------------------------------------
// cambiar estatus
// -------------------------------------------------------------------------------------------------
function cambiarEstatusPedido(id) {
    $.ajax({
        url: 'app/controllers/PedidoController.php',
        type: 'POST',
        dataType: 'json',
        data: { action: 'detalle', id_pedido: id }
    }).done(function(respuesta) {
        if (!respuesta.success) {
            mostrarToastErrorPedido(respuesta.message || 'No se pudo cargar el detalle del pedido.');
            return;
        }

        confirmarCambioEstatusPedido(id, respuesta.data);
    }).fail(function(xhr) {
        mostrarErrorAjax(xhr, 'No se pudo cargar el detalle del pedido.');
    });
}

function confirmarCambioEstatusPedido(id, detalle) {
    var hoy = new Date();
    var fechaActual = hoy.getFullYear() + '-' +
        String(hoy.getMonth() + 1).padStart(2, '0') + '-' +
        String(hoy.getDate()).padStart(2, '0');

    Swal.fire({
        title: 'Revisar pedido #' + escaparHtml(id),
        html: '<p>Contenido del pedido antes de cambiar el estatus:</p>' +
            construirTablaDetallePedido(detalle) +
            '<div style="text-align: left;">' +
                '<label for="estatusPedido">Nuevo estatus</label>' +
                '<select id="estatusPedido" class="form-control">' +
                    '<option value="">Seleccione un estatus</option>' +
                    '<option value="2">Entregado/Listo</option>' +
                    '<option value="3">Cancelado</option>' +
                '</select>' +
                '<div id="grupoFechaEntregaPedido" style="display: none; margin-top: 15px;">' +
                    '<label for="fechaEntregaPedido">Fecha de entrega</label>' +
                    '<input type="date" id="fechaEntregaPedido" class="form-control" value="' + fechaActual + '">' +
                '</div>' +
            '</div>',
        showCancelButton: true,
        confirmButtonText: 'Cambiar estatus',
        cancelButtonText: 'Cancelar',
        width: 'min(900px, 95vw)',
        didOpen: function() {
            var estatus = document.getElementById('estatusPedido');
            var grupoFecha = document.getElementById('grupoFechaEntregaPedido');
            var fechaEntrega = document.getElementById('fechaEntregaPedido');

            estatus.addEventListener('change', function() {
                grupoFecha.style.display = estatus.value === '2' ? 'block' : 'none';
            });
        },
        preConfirm: function() {
            var estatus = document.getElementById('estatusPedido').value;
            var fechaEntrega = document.getElementById('fechaEntregaPedido').value;

            var errorValidacion = Validaciones.validarCambioEstatusPedido(estatus, fechaEntrega);
            if (errorValidacion) {
                Swal.showValidationMessage(errorValidacion);
                return false;
            }

            return {
                id_estatus: estatus,
                fecha_entrega: estatus === '2' ? fechaEntrega : null
            };
        }
    }).then(function(resultado) {
        if (!resultado.isConfirmed || !resultado.value) {
            return;
        }

        $.ajax({
            url: 'app/controllers/PedidoController.php',
            type: 'POST',
            dataType: 'json',
            data: {
                action: 'cambiarEstatus',
                id: id,
                id_estatus: resultado.value.id_estatus,
                fecha_entrega: resultado.value.fecha_entrega
            }
        }).done(function(respuesta) {
            if (!respuesta.success) {
                mostrarToastErrorPedido(respuesta.message || 'No se pudo cambiar el estatus.');
                return;
            }
            listarPedidos();
            mostrarToastPedido('success', respuesta.message || 'Estatus actualizado correctamente.');
        }).fail(function(xhr) {
            mostrarErrorAjax(xhr, 'No se pudo cambiar el estatus.');
        });
    });
}

function visualizarPedido(id) {
    $.ajax({
        url: 'app/controllers/PedidoController.php',
        type: 'POST',
        dataType: 'json',
        data: { action: 'detalle', id_pedido: id }
    }).done(function(respuesta) {
        if (!respuesta.success) {
            mostrarToastErrorPedido(respuesta.message || 'No se pudo cargar el detalle del pedido.');
            return;
        }

        var pedido = pedidos.find(function(item) {
            return String(item.id) === String(id);
        });
        var informacionPedido = pedido
            ? '<div style="text-align: left;">' +
                '<p><strong>Cliente:</strong> ' + escaparHtml(pedido.cliente_completo || pedido.cliente || 'No disponible') + '</p>' +
                '<p><strong>Vendedor:</strong> ' + escaparHtml(pedido.vendedor_completo || pedido.vendedor || 'No disponible') + '</p>' +
                '<p><strong>Fecha del pedido:</strong> ' + escaparHtml(formatearFechaPedido(pedido.fecha)) + '</p>' +
                '<p><strong>Fecha de entrega:</strong> ' + escaparHtml(formatearFechaPedido(pedido.fecha_entrega)) + '</p>' +
                '<p><strong>Estatus:</strong> ' + escaparHtml(pedido.estatus || 'No disponible') + '</p>' +
            '</div>'
            : '<p>No se pudo encontrar la información general del pedido.</p>';

        Swal.fire({
            title: 'Detalle del pedido #' + escaparHtml(id),
            html: informacionPedido + construirTablaDetallePedido(
                respuesta.data,
                pedido ? pedido.total : null
            ),
            showCloseButton: true,
            confirmButtonText: 'Cerrar',
            width: 'min(900px, 95vw)'
        });
    }).fail(function(xhr) {
        mostrarErrorAjax(xhr, 'No se pudo cargar el detalle del pedido.');
    });
}

function formatearFechaPedido(fecha) {
    return Validaciones.formatearFechaIso(fecha);
}

function construirTablaDetallePedido(detalle, total) {
    var filas = '';
    $.each(detalle || [], function(indice, item) {
        var nombre = item.producto || '';
        if (item.presentacion || item.medida) {
            nombre += ' (' + [item.presentacion, item.medida].filter(Boolean).join(' ') + ')';
        }

        var cantidad = Number(item.cantidad);
        var precio = Number(item.precio_unitario);
        var subtotal = Number(item.subtotal);
        filas += '<tr>' +
            '<td>' + escaparHtml(nombre) + '</td>' +
            '<td>' + cantidad + '</td>' +
            '<td>$' + precio.toFixed(2) + '</td>' +
            '<td>$' + subtotal.toFixed(2) + '</td>' +
            '</tr>';
    });

    if (!filas) {
        filas = '<tr><td colspan="4">Este pedido no tiene productos registrados.</td></tr>';
    }

    var filaTotal = '';
    if (total !== null && total !== undefined && isFinite(Number(total))) {
        filaTotal = '<tfoot><tr>' +
            '<th colspan="3" style="text-align: right;">Total a pagar</th>' +
            '<th>$' + Number(total).toFixed(2) + '</th>' +
            '</tr></tfoot>';
    }

    return '<div style="max-height: 260px; max-width: 100%; overflow: auto;">' +
        '<table class="table table-bordered table-striped" style="min-width: 640px; white-space: nowrap; margin-bottom: 0;">' +
            '<thead><tr><th>Producto</th><th>Cantidad</th><th>Precio</th><th>Subtotal</th></tr></thead>' +
            '<tbody>' + filas + '</tbody>' +
            filaTotal +
        '</table>' +
    '</div>';
}
