const app = new Vue({
    el: '#app', 
    
    data: {
        inventario: [], 
        
        nuevoNombre: '',
        nuevaCantidad: 0,
        ventaNombre: '',
        ventaCantidad: 0,
        terminoBusqueda: '',
        animacionActiva: false,
        
        pestañaActiva: 'Transacciones' 
    },
    
    // ===============================================
    // PROPIEDADES COMPUTADAS (Filtrado y Alerta)
    // ===============================================
    computed: {
        inventarioFiltrado() {
            if (!this.terminoBusqueda) {
                return this.inventario;
            }

            const busqueda = this.terminoBusqueda.toLowerCase();

            return this.inventario.filter(producto => {
                return producto.nombre.toLowerCase().includes(busqueda);
            });
        },
        
        stockBajo() {
            const LIMITE = 1; 
            return this.inventario.filter(producto => producto.cantidad <= LIMITE);
        }
    },

    // ===============================================
    // MÉTODOS Y FUNCIONES
    // ===============================================
    methods: {
        // --- PERSISTENCIA & BORRADO GLOBAL ---
        cargarInventario() {
            const datosGuardados = localStorage.getItem('inventarioDatosVue');
            if (datosGuardados) {
                this.inventario = JSON.parse(datosGuardados);
            }
        },
        
        guardarInventario() {
            localStorage.setItem('inventarioDatosVue', JSON.stringify(this.inventario));
        },
        
        borrarInventarioLocal() {
            if (confirm("¿Estás seguro de que deseas eliminar PERMANENTEMENTE todo el inventario guardado en este navegador?")) {
                localStorage.removeItem('inventarioDatosVue'); 
                this.inventario = []; 
                alert("Inventario local borrado con éxito.");
            }
        },
        
        eliminarProducto(nombreProducto) {
            const nombreNormalizado = nombreProducto.toLowerCase();
            
            if (confirm(`¿Estás seguro de que deseas eliminar completamente "${nombreProducto}" y sus ${this.inventario.find(p => p.nombre.toLowerCase() === nombreNormalizado).cantidad} unidades del inventario?`)) {
                
                this.inventario = this.inventario.filter(p => p.nombre.toLowerCase() !== nombreNormalizado);
                this.guardarInventario();
            }
        },

        // --- LÓGICA DE NEGOCIO ---
        agregarProducto() {
            const nombre = this.nuevoNombre.trim();
            const cantidad = this.nuevaCantidad;

            if (nombre && cantidad > 0) {
                const productoExistente = this.inventario.find(p => p.nombre.toLowerCase() === nombre.toLowerCase());

                if (productoExistente) {
                    productoExistente.cantidad += cantidad;
                } else {
                    this.inventario.push({ nombre, cantidad });
                }
                
                this.nuevoNombre = '';
                this.nuevaCantidad = 1;
                this.guardarInventario();

                this.animacionActiva = true;
                setTimeout(() => {
                    this.animacionActiva = false;
                    this.pestañaActiva = 'Inventario'; 
                }, 300); 
            }
        },

        registrarVenta() {
            const nombre = this.ventaNombre.trim();
            const cantidad = this.ventaCantidad;
            
            if (nombre && cantidad > 0) {
                const productoVendido = this.inventario.find(p => p.nombre.toLowerCase() === nombre.toLowerCase());

                if (productoVendido) {
                    if (productoVendido.cantidad >= cantidad) {
                        productoVendido.cantidad -= cantidad;
                        
                        this.ventaNombre = '';
                        this.ventaCantidad = 1;
                        this.guardarInventario();
                        
                        this.pestañaActiva = 'Inventario'; 
                        
                    } else {
                        alert(`Error: Solo hay ${productoVendido.cantidad} unidades de ${nombre} en stock.`);
                    }
                } else {
                    alert(`Error: El producto "${nombre}" no se encuentra en el inventario.`);
                }
            }
        }
    },
    
    created() {
        this.cargarInventario();
    }
});