const Validaciones = {
    expresiones: {
        cedula: /^[0-9]{7,10}$/,
        nombreApellido: /^[a-zA-ZáéíóúÁÉÍÓÚñÑ\s]{2,25}$/,
        telefono: /^(?:\+58|0)(?:412|414|424|416|426|422|251)\d{7}$/,
        entero: /^[0-9]+$/,
        username: /^[a-zA-Z0-9_]{4,15}$/,
        password: /^(?=.*\d)(?=.*[\u0021-\u002b\u003c-\u0040])(?=.*[A-Z])(?=.*[a-z])\S{8,16}$/,
        passwordConfiguracion: /^(?=.*\d)(?=.*[\W_])(?=.*[A-Z])(?=.*[a-z])\S{8,16}$/,
        nombreCliente: /^\p{L}[\p{L}\p{M}]*(?: +\p{L}[\p{L}\p{M}]*)*$/u,
        nombreUbicacion: /^[\p{L}\p{M}][\p{L}\p{M} .'-]*$/u,
        textoNoVacio: /.*\S+.*/,
        precioProducto: /^(?=.*[1-9])\d+(?:\.\d{1,6})?$/,
        noDigitosGlobal: /[^0-9]/g,
        espaciosGlobales: /\s+/g,
        apostrofeGlobal: /'/g,
        cerosDecimalesFinales: /(\.\d*?)0+$/,
        puntoFinal: /\.$/,
        espacio: /\s/,
        espaciosInvalidos: /^\s|\s$|\s{2,}/,
        fechaIso: /^(\d{4})-(\d{2})-(\d{2})$/
    },
    limites: {
        cedulaPersonal: 10,
        nombrePersonal: 25,
        telefonoPersonal: 15,
        username: 15,
        password: 16,
        nombreRol: 20,
        nombreProducto: 40,
        cedulaCliente: 20,
        nombreCliente: 50,
        direccionCliente: 100,
        nombreUbicacion: 50,
        nombreCiudad: 26,
        catalogo: {
            categoria: 40,
            subcategoria: 40,
            unidad_medida: 40,
            presentacion: 50,
            linea_producto: 40
        }
    },
    mensajes: {
        login: {
            usuarioVacio: 'Escribe tu usuario para continuar.',
            usuarioInvalido: 'El usuario debe tener entre 4 y 15 caracteres.',
            usuarioFormato: 'Debe tener entre 4 y 15 caracteres (sin espacios).',
            passwordVacia: 'Escribe tu contraseña para continuar.'
        },
        pedido: {
            cantidadInvalida: 'La cantidad debe ser un entero positivo.',
            cantidadAcumulada: 'La cantidad total del producto no es válida.',
            detalleVacio: 'Agrega al menos un producto antes de guardar el pedido.',
            productoInvalido: 'Selecciona un producto válido.',
            estatusVacio: 'Selecciona el nuevo estatus del pedido.',
            fechaEntregaVacia: 'Selecciona la fecha de entrega.'
        },
        orden: {
            id_cliente: 'Selecciona el cliente de la orden.',
            id_vendedor: 'Selecciona el vendedor responsable de la orden.',
            fecha: 'Selecciona la fecha de la orden.',
            id_estatus: 'Selecciona el estatus de la orden.'
        },
        permisos: {
            nombreRol: 'Ingrese un nombre de rol válido de hasta 20 caracteres.',
            moduloVacio: 'Por favor seleccione un módulo.',
            moduloDuplicado: 'Este módulo ya ha sido agregado a la lista.'
        },
        catalogo: {
            camposIncompletos: 'Complete todos los campos solicitados.'
        }
    },
    cedula: function(valor) {
        // Solo numeros, longitud estricta de 7 a 10 dígitos.
        const num = parseInt(valor, 10);
        return Validaciones.expresiones.cedula.test(valor) && num >= 5000000;
    },
    nombre: function(valor) {
        // Letras con acentos, de 2 a 25 caracteres
        return Validaciones.expresiones.nombreApellido.test(valor) && valor.trim().length > 0;
    },
    apellido: function(valor) {
        // Letras con acentos, de 2 a 25 caracteres
        return Validaciones.expresiones.nombreApellido.test(valor) && valor.trim().length > 0;
    },
    telefono: function(valor) {
        // El telefono (prefijo + exactamente 7 dígitos)
        return Validaciones.expresiones.telefono.test(valor);
    },
    numeroEnteroPositivo: function(valor) {
        return Validaciones.expresiones.entero.test(String(valor)) &&
            Number.isSafeInteger(Number(valor)) &&
            Number(valor) > 0;
    },
    
    username: function(valor) {
        // Alfanumerico, entre 4 y 15 caracteres
        return Validaciones.expresiones.username.test(valor);
    },
    passwordConfiguracion: function(valor) {
        return Validaciones.expresiones.passwordConfiguracion.test(valor);
    },
    password: function(valor) {
        // 8 a 16 caracteres, 1 mayuscula, 1 minuscula, 1 numero, 1 caracter especial
        return Validaciones.expresiones.password.test(valor);
    },
    esTextoNoVacio: function(valor) {
        return typeof valor === 'string' && valor.trim() !== '';
    },
    aplicarMaxLength: function(selector, limite) {
        jQuery(selector).attr('maxlength', limite);
    },
    configurarCamposPersonal: function() {
        Validaciones.aplicarMaxLength('#cedula', Validaciones.limites.cedulaPersonal);
        Validaciones.aplicarMaxLength('#nombre, #apellido', Validaciones.limites.nombrePersonal);
        Validaciones.aplicarMaxLength('#telefono', Validaciones.limites.telefonoPersonal);
    },
    configurarCamposUsuario: function() {
        Validaciones.aplicarMaxLength('#username, #edit_username', Validaciones.limites.username);
        Validaciones.aplicarMaxLength('#password_usuario, #edit_password', Validaciones.limites.password);
    },
    configurarNombreRol: function(selector) {
        Validaciones.aplicarMaxLength(selector, Validaciones.limites.nombreRol);
    },
    esTeclaEspacio: function(evento) {
        return evento.key === ' ' || evento.code === 'Space';
    },
    normalizarSinEspacios: function(valor) {
        return String(valor == null ? '' : valor).replace(Validaciones.expresiones.espaciosGlobales, '');
    },
    normalizarCedulaCliente: function(valor) {
        return String(valor == null ? '' : valor)
            .replace(Validaciones.expresiones.noDigitosGlobal, '')
            .slice(0, 20);
    },
    validarLoginUsuario: function(valor) {
        return Validaciones.esTextoNoVacio(String(valor == null ? '' : valor).trim()) &&
            Validaciones.username(String(valor).trim());
    },
    validarLoginPassword: function(valor) {
        return Validaciones.esTextoNoVacio(String(valor == null ? '' : valor));
    },
    validarCampoPersonal: function(campo, valor) {
        let normalizado = String(valor == null ? '' : valor);
        if (campo === 'cedula' || campo === 'telefono') {
            normalizado = Validaciones.normalizarSinEspacios(normalizado);
        }

        if (normalizado === '') {
            return { valor: normalizado, valido: false };
        }

        const espaciosInvalidos = campo === 'cedula' || campo === 'telefono'
            ? Validaciones.expresiones.espacio.test(normalizado)
            : Validaciones.expresiones.espaciosInvalidos.test(normalizado);
        const valido = !espaciosInvalidos &&
            typeof Validaciones[campo] === 'function' &&
            Validaciones[campo](normalizado);

        return { valor: normalizado, valido: valido };
    },
    validarCampoUsuario: function(campo, valor) {
        let normalizado = String(valor == null ? '' : valor);
        const camposSinEspacios = ['username', 'edit_username', 'password_usuario', 'edit_password'];
        if (camposSinEspacios.indexOf(campo) !== -1) {
            normalizado = Validaciones.normalizarSinEspacios(normalizado);
        }

        let valido = false;
        if (normalizado !== '') {
            if (campo === 'username' || campo === 'edit_username') {
                valido = Validaciones.username(normalizado);
            } else if (campo === 'password_usuario' || campo === 'edit_password') {
                valido = Validaciones.passwordConfiguracion(normalizado);
            } else if (['usuario_id_personal', 'usuario_cod_rol', 'edit_usuario_cod_rol'].indexOf(campo) !== -1) {
                valido = true;
            }
        }

        return { valor: normalizado, valido: valido };
    },
    validarOrden: function(campo, valor) {
        return ['id_cliente', 'id_vendedor', 'fecha', 'id_estatus'].indexOf(campo) !== -1 &&
            typeof valor === 'string' &&
            Validaciones.esTextoNoVacio(valor);
    },
    camposOrden: function(esEdicion) {
        const campos = ['id_cliente', 'id_vendedor', 'fecha'];
        if (esEdicion) campos.push('id_estatus');
        return campos;
    },
    etiquetaOrden: function(campo) {
        return {
            id_cliente: 'Cliente',
            id_vendedor: 'Vendedor',
            fecha: 'Fecha',
            id_estatus: 'Estatus'
        }[campo];
    },
    validarCantidadPedido: function(cantidad) {
        return Number.isSafeInteger(cantidad) &&
            cantidad > 0;
    },
    validarCantidadTotalPedido: function(actual, adicional) {
        const total = actual + adicional;
        return Number.isSafeInteger(total) &&
            total > 0;
    },
    configurarProductoPedidoRequerido: function(requerido) {
        const $producto = jQuery('#buscar_producto');
        if (requerido) $producto.rules('add', { required: true });
        else $producto.rules('remove', 'required');
    },
    mostrarErrorPedido: function(campo, mensaje) {
        const error = {};
        error[campo] = mensaje;
        jQuery('#formPedido').validate().showErrors(error);
    },
    validarCambioEstatusPedido: function(estatus, fecha) {
        if (!estatus) return Validaciones.mensajes.pedido.estatusVacio;
        if (estatus === '2' && !fecha) return Validaciones.mensajes.pedido.fechaEntregaVacia;
        return '';
    },
    formatearFechaIso: function(fecha) {
        if (!fecha) return 'No registrada';
        const coincidencia = Validaciones.expresiones.fechaIso.exec(String(fecha));
        return coincidencia
            ? coincidencia[3] + '/' + coincidencia[2] + '/' + coincidencia[1]
            : String(fecha);
    },
    formatearDecimal: function(valor) {
        if (valor === null || valor === undefined || valor === '') return '$0';
        return '$' + String(valor)
            .replace(Validaciones.expresiones.cerosDecimalesFinales, '$1')
            .replace(Validaciones.expresiones.puntoFinal, '');
    },
    validarCatalogo: function(tabla, datos) {
        const nombreOriginal = String(datos.nombre == null ? '' : datos.nombre);
        const nombre = nombreOriginal.trim();
        const limite = Validaciones.limites.catalogo[tabla];
        if (!limite || !Validaciones.esTextoNoVacio(nombre) || nombreOriginal.length > limite) {
            return { valido: false, mensaje: Validaciones.mensajes.catalogo.camposIncompletos };
        }
        if (tabla === 'subcategoria' && !Validaciones.esTextoNoVacio(String(datos.id_categoria || '').trim())) {
            return { valido: false, mensaje: Validaciones.mensajes.catalogo.camposIncompletos };
        }
        if (tabla === 'linea_producto' && !Validaciones.esTextoNoVacio(String(datos.id_subcategoria || '').trim())) {
            return { valido: false, mensaje: Validaciones.mensajes.catalogo.camposIncompletos };
        }
        return { valido: true, mensaje: '' };
    },
    configurarNombreCatalogo: function(selector, tabla) {
        Validaciones.aplicarMaxLength(selector, Validaciones.limites.catalogo[tabla]);
    },
    validarNombreRol: function(valor) {
        const nombre = String(valor == null ? '' : valor);
        return Validaciones.esTextoNoVacio(nombre) && nombre.length <= Validaciones.limites.nombreRol;
    },
    formularioCompleto: function(estado) {
        return Object.keys(estado).length > 0 && Object.values(estado).every(function(valido) {
            return valido === true;
        });
    },
    moduloYaAsignado: function(modulos, idModulo) {
        return modulos.indexOf(String(idModulo)) !== -1;
    }
};

function toggleError(input, isValid, errorId) {
    if (isValid) {
        $(input).removeClass('input-error').addClass('input-success');
        $('#' + errorId).slideUp(200);
    } else {
        $(input).removeClass('input-success').addClass('input-error');
        $('#' + errorId).slideDown(200);
    }

}

Validaciones.registrarMetodosJQuery = function() {
    if (!jQuery.validator) return;

    if (!jQuery.validator.methods.clienteNombre) {
        jQuery.validator.addMethod('clienteNombre', function(value, element) {
            return this.optional(element) || Validaciones.expresiones.nombreCliente.test(jQuery.trim(value));
        }, 'Use solo letras y espacios.');
    }

    if (!jQuery.validator.methods.nombreUbicacion) {
        jQuery.validator.addMethod('nombreUbicacion', function(value, element) {
            return this.optional(element) || Validaciones.expresiones.nombreUbicacion.test(jQuery.trim(value));
        }, 'Ingrese un nombre válido.');
    }

    if (!jQuery.validator.methods.sinEspaciosVacios) {
        jQuery.validator.addMethod('sinEspaciosVacios', function(value, element) {
            return this.optional(element) || Validaciones.expresiones.textoNoVacio.test(value);
        }, 'El campo no puede contener solo espacios en blanco.');
    }

    if (!jQuery.validator.methods.precioProductoValido) {
        jQuery.validator.addMethod('precioProductoValido', function(value, element) {
            return this.optional(element) || Validaciones.expresiones.precioProducto.test(value);
        }, 'El precio debe ser mayor que 0 y tener como máximo 6 decimales.');
    }
};

Validaciones.configurarProducto = function(formulario, alEnviar) {
    Validaciones.registrarMetodosJQuery();
    Validaciones.aplicarMaxLength(jQuery(formulario).find('[name="nombre"]'), Validaciones.limites.nombreProducto);
    jQuery(formulario).find('[name="precio"]').attr('step', 'any');
    jQuery(formulario).validate({
        rules: {
            nombre: { required: true, maxlength: Validaciones.limites.nombreProducto, sinEspaciosVacios: true },
            id_linea: { required: true },
            presentacion: { required: true },
            id_medida: { required: true },
            precio: { required: true, number: true, min: 0.000001, precioProductoValido: true }
        },
        messages: {
            nombre: {
                required: 'El campo nombre del producto no puede estar vacío.',
                maxlength: 'El nombre es demasiado largo.',
                sinEspaciosVacios: 'El nombre no puede contener solo espacios en blanco.'
            },
            id_linea: { required: 'Debe seleccionar una línea de producto.' },
            presentacion: { required: 'Debe seleccionar una presentación.' },
            id_medida: { required: 'Debe seleccionar una unidad de medida.' },
            precio: {
                required: 'El precio del producto no puede estar vacío.',
                number: 'Ingrese un número válido.',
                min: 'El precio debe ser mayor que 0.',
                precioProductoValido: 'Use un precio mayor que 0 y con máximo 6 decimales.'
            }
        },
        errorElement: 'small',
        errorClass: 'txt-error',
        highlight: function(element) {
            var $linea = jQuery(element).closest('.form-line');
            if (!$linea.length) $linea = jQuery(element).closest('.input-group').find('.form-line');
            $linea.css('border-bottom', '2px solid #F44336');
        },
        unhighlight: function(element) {
            var $linea = jQuery(element).closest('.form-line');
            if (!$linea.length) $linea = jQuery(element).closest('.input-group').find('.form-line');
            $linea.css('border-bottom', '2px solid #4CAF50');
        },
        errorPlacement: function(error, element) {
            error.css({ color: '#F44336', display: 'block', marginTop: '5px' });
            var $linea = element.closest('.form-line');
            if (!$linea.length) $linea = element.closest('.input-group').find('.form-line');
            error.insertAfter($linea);
        },
        submitHandler: function() {
            alEnviar();
        }
    });
};

Validaciones.configurarCliente = function(selector, esEdicion, alEnviar) {
    Validaciones.registrarMetodosJQuery();
    Validaciones.aplicarMaxLength(jQuery(selector).find('[name="cedula"]'), Validaciones.limites.cedulaCliente);
    Validaciones.aplicarMaxLength(jQuery(selector).find('[name="nombre"], [name="apellido"]'), Validaciones.limites.nombreCliente);
    Validaciones.aplicarMaxLength(jQuery(selector).find('[name="direccion"]'), Validaciones.limites.direccionCliente);
    jQuery(selector).validate({
        rules: {
            cedula: {
                required: true,
                digits: true,
                minlength: 5,
                maxlength: Validaciones.limites.cedulaCliente,
                remote: {
                    url: 'app/controllers/ClienteController.php',
                    type: 'POST',
                    data: {
                        action: function() { return 'validarCedula'; },
                        id: function() {
                            return esEdicion ? (jQuery(selector).find('#idEditar').val() || 0) : 0;
                        }
                    },
                    dataFilter: function(response) {
                        return JSON.parse(response).success ? 'true' : 'false';
                    }
                }
            },
            nombre: {
                required: true,
                clienteNombre: true,
                maxlength: Validaciones.limites.nombreCliente,
                normalizer: function(value) { return jQuery.trim(value); }
            },
            apellido: {
                required: true,
                clienteNombre: true,
                maxlength: Validaciones.limites.nombreCliente,
                normalizer: function(value) { return jQuery.trim(value); }
            },
            sexo: { required: true },
            id_ciudad: { required: true },
            direccion: {
                required: true,
                maxlength: Validaciones.limites.direccionCliente,
                normalizer: function(value) { return jQuery.trim(value); }
            }
        },
        messages: {
            cedula: {
                required: 'La cédula es obligatoria.',
                digits: 'La cédula solo debe contener números.',
                minlength: 'La cédula debe contener entre 5 y 20 números.',
                maxlength: 'La cédula debe contener entre 5 y 20 números.',
                remote: 'La cédula ya está registrada.'
            },
            nombre: {
                required: 'El nombre es obligatorio.',
                maxlength: 'El nombre no debe exceder 50 caracteres.',
                clienteNombre: 'El nombre solo debe contener letras y espacios.'
            },
            apellido: {
                required: 'El apellido es obligatorio.',
                maxlength: 'El apellido no debe exceder 50 caracteres.',
                clienteNombre: 'El apellido solo debe contener letras y espacios.'
            },
            sexo: { required: 'Selecciona el sexo.' },
            id_ciudad: { required: 'Selecciona una ciudad.' },
            direccion: {
                required: 'La dirección es obligatoria.',
                maxlength: 'La dirección no debe exceder los 100 caracteres.'
            }
        },
        errorElement: 'small',
        errorClass: 'txt-error',
        highlight: function(element) {
            jQuery(element).removeClass('cliente-input-success').addClass('cliente-input-error');
            jQuery(element).closest('.form-line').css('border-bottom', '2px solid #F44336');
        },
        unhighlight: function(element) {
            jQuery(element).removeClass('cliente-input-error').addClass('cliente-input-success');
            jQuery(element).closest('.form-line').css('border-bottom', '2px solid #4CAF50');
        },
        errorPlacement: function(error, element) {
            error.css({ color: '#F44336', display: 'block', marginTop: '5px' });
            var $linea = element.closest('.form-line');
            error.insertAfter($linea.length ? $linea : element);
        },
        invalidHandler: function() {
            if (typeof toast === 'function') toast('error', 'Completa los campos solicitados.');
        },
        submitHandler: function() {
            alEnviar();
        }
    });
};

Validaciones.configurarLineaProducto = function(selector, alEnviar) {
    Validaciones.aplicarMaxLength(jQuery(selector).find('[name="nombre"]'), Validaciones.limites.catalogo.linea_producto);
    jQuery(selector).validate({
        rules: {
            id_subcategoria: { required: true },
            nombre: {
                required: true,
                maxlength: Validaciones.limites.catalogo.linea_producto,
                normalizer: function(value) { return jQuery.trim(value); }
            }
        },
        messages: {
            id_subcategoria: { required: 'Seleccione una subcategoría.' },
            nombre: {
                required: 'El nombre de la línea es obligatorio.',
                maxlength: 'El nombre no puede exceder los 40 caracteres.'
            }
        },
        errorElement: 'small',
        errorClass: 'txt-error',
        highlight: function(element) {
            jQuery(element).closest('.form-line').css('border-bottom', '2px solid #F44336');
        },
        unhighlight: function(element) {
            jQuery(element).closest('.form-line').css('border-bottom', '2px solid #4CAF50');
        },
        errorPlacement: function(error, element) {
            error.css({ color: '#F44336', display: 'block', marginTop: '5px' });
            var $linea = element.closest('.form-line');
            error.insertAfter($linea.length ? $linea : element);
        },
        invalidHandler: function() {
            if (typeof mostrarErrorSubcategoria === 'function') {
                mostrarErrorSubcategoria('Completa los campos solicitados.');
            }
        },
        submitHandler: function() {
            alEnviar();
        }
    });
};

Validaciones.configurarUbicacion = function(selector, tipo, alEnviar) {
    Validaciones.registrarMetodosJQuery();
    var nombre = tipo === 'ciudad' ? 'nombre_ciudad' : 'nombre';
    var longitud = tipo === 'ciudad' ? Validaciones.limites.nombreCiudad : Validaciones.limites.nombreUbicacion;
    var rules = {};
    var messages = {};
    Validaciones.aplicarMaxLength(jQuery(selector).find('[name="' + nombre + '"]'), longitud);

    if (tipo === 'municipio' || tipo === 'ciudad') {
        rules.id_estado = { required: true };
        messages.id_estado = { required: 'Seleccione un estado.' };
    }
    if (tipo === 'ciudad') {
        rules.id_municipio = { required: true };
        messages.id_municipio = { required: 'Seleccione un municipio.' };
    }
    rules[nombre] = {
        required: true,
        nombreUbicacion: true,
        maxlength: longitud,
        normalizer: function(value) { return jQuery.trim(value); }
    };
    messages[nombre] = {
        required: tipo === 'estado'
            ? 'El nombre del estado es obligatorio.'
            : tipo === 'municipio'
                ? 'El nombre del municipio es obligatorio.'
                : 'El nombre de la ciudad es obligatorio.',
        maxlength: tipo === 'ciudad'
            ? 'El nombre de la ciudad no puede exceder los 26 caracteres.'
            : tipo === 'municipio'
                ? 'El nombre del municipio no puede exceder los 50 caracteres.'
                : 'El nombre del estado no puede exceder los 50 caracteres.'
    };

    jQuery(selector).validate({
        rules: rules,
        messages: messages,
        errorElement: 'small',
        errorClass: 'txt-error',
        highlight: function(element) {
            var $campo = jQuery(element);
            var $linea = $campo.closest('.form-line');
            ($linea.length ? $linea : $campo.closest('.form-group')).css('border-bottom', '2px solid #F44336');
        },
        unhighlight: function(element) {
            var $campo = jQuery(element);
            var $linea = $campo.closest('.form-line');
            ($linea.length ? $linea : $campo.closest('.form-group')).css('border-bottom', '2px solid #4CAF50');
        },
        errorPlacement: function(error, element) {
            error.css({ color: '#F44336', display: 'block', marginTop: '5px' });
            var $linea = element.closest('.form-line');
            error.insertAfter($linea.length ? $linea : element);
        },
        invalidHandler: function() {
            if (typeof mostrarToastUbicacion === 'function') {
                mostrarToastUbicacion('error', 'Completa los campos solicitados.');
            }
        },
        submitHandler: function(form) {
            alEnviar(form);
        }
    });
};

if (typeof jQuery !== 'undefined' &&
    jQuery.fn.validate &&
    jQuery('#formPedido').length) {
    jQuery('#formPedido').validate({
        rules: {
            id_cliente: {
                required: true
            },
            id_vendedor: {
                required: true
            },
            fecha_pedido: {
                required: true,
                date: true
            },
            id_producto: {
                required: true
            },
            cantidad: {
                required: true,
                digits: true,
                min: 1
            },
            usuario: {
                required: true,
                minlength: 4,
                maxlength: 15
            },
            password: {
                required: true,
                minlength: 8,
                maxlength: 16
            }
        },
        messages: {
            id_cliente: {
                required: "Seleccione un cliente."
            },
            id_vendedor: {
                required: "Seleccione un vendedor."
            },
            fecha_pedido: {
                required: "Ingrese la fecha del pedido.",
                date: "Ingrese una fecha válida."
            },
            id_producto: {
                required: "Seleccione un producto."
            },
            cantidad: {
                required: "Ingrese la cantidad.",
                digits: "Ingrese un número entero.",
                min: "La cantidad debe ser al menos 1."
            },
            usuario: {
                required: "Ingrese un nombre de usuario.",
                minlength: "El nombre de usuario debe tener al menos 4 caracteres.",
                maxlength: "El nombre de usuario no puede exceder 15 caracteres."
            },
            password: {
                required: "Ingrese una contraseña.",
                minlength: "La contraseña debe tener al menos 8 caracteres.",
                maxlength: "La contraseña no puede exceder 16 caracteres."
            }   
        },
        submitHandler: function() {
            if (!detallePedido.length) {
                jQuery('#formPedido').validate().showErrors({
                    id_producto: 'Agrega al menos un producto antes de guardar el pedido.'
                });
                return false;
            }

            guardarPedido();
            return false;
        }
    });



    
}