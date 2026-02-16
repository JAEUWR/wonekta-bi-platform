/**
 * WONEKTA Dashboard Engine
 * Refactored by José Adrián Estrada Uribe
 */

class WonektaApp {
    constructor() {
        this.API_URL = "https://script.google.com/macros/s/AKfycbyKhutNJl1zphQV8uxS9NQhiHrinu88vYOJv8mPZBhACH8UocC6hVSvYD0asMHfhh2-BQ/exec";
        this.PAGE_SIZE = 50;
        
        // Mapeo Resiliente de Datos
        this.DICT = {
            fecha: ['fecha', 'timestamp'],
            ejecutivo: ['ejecutivo', 'vendedor', 'usuario'],
            cliente: ['cliente', 'nombre'],
            dnReal: ['real', 'portar'],
            tramite: ['tramite', 'transitorio', 'dn'], 
            folio: ['folio', 'id'],
            estatus: ['estatus', 'status'],
        };

        // Estado de la aplicación
        this.rawData = [];
        this.filteredData = [];
        this.dashDateMode = 'day';
        this.listDateMode = 'day';
        this.filterType = 'all';
        this.listViewMode = 'grid';
        this.currentLimit = this.PAGE_SIZE;
        this.dashSelectedExecs = [];
        this.listSelectedExecs = [];

        this.init();
    }

    async init() {
        this.cacheDOM();
        this.bindEvents();
        this.setDefaultDates();
        await this.loadData();
    }

    cacheDOM() {
        this.dom = {
            loader: document.getElementById('loader'),
            viewResumen: document.getElementById('viewResumen'),
            viewListado: document.getElementById('viewListado'),
            leaderboard: document.getElementById('leaderboardBody'),
            cardsGrid: document.getElementById('cardsGrid'),
            tableBody: document.getElementById('tableBody'),
            kpiTotal: document.getElementById('kpiDashTotal'),
            kpiSuccess: document.getElementById('kpiDashSuccess'),
            kpiReject: document.getElementById('kpiDashReject'),
            kpiUse: document.getElementById('kpiDashUse'),
            inputBusqueda: document.getElementById('inputBusqueda')
        };
    }

    bindEvents() {
        document.getElementById('tabResumen').onclick = () => this.switchView('resumen');
        document.getElementById('tabListado').onclick = () => this.switchView('listado');
        document.getElementById('btnDashModeDay').onclick = () => this.setDateMode('day', 'dash');
        document.getElementById('btnDashModeRange').onclick = () => this.setDateMode('range', 'dash');
        this.dom.inputBusqueda.oninput = () => this.applyFilters();
        
        // Cierre de dropdowns
        document.addEventListener('click', (e) => {
            if (!e.target.closest('#btnDashExec') && !e.target.closest('#dashExecDropdown')) {
                document.getElementById('dashExecDropdown').classList.add('hidden');
            }
        });
    }

    setDefaultDates() {
        const localISO = new Date(new Date().getTime() - new Date().getTimezoneOffset() * 60000).toISOString().slice(0, 10);
        ['dashDateStart', 'dashDateEnd', 'listDateStart', 'listDateEnd'].forEach(id => {
            document.getElementById(id).value = localISO;
        });
    }

    async loadData() {
        try {
            const res = await fetch(this.API_URL);
            const data = await res.json();
            this.rawData = data.reverse();
            this.updateDashboard();
            this.applyFilters();
            this.hideLoader();
        } catch (e) {
            console.error("Error cargando datos:", e);
        }
    }

    hideLoader() {
        this.dom.loader.style.opacity = '0';
        setTimeout(() => this.dom.loader.style.display = 'none', 600);
    }

    switchView(view) {
        const isRes = view === 'resumen';
        this.dom.viewResumen.classList.toggle('hidden', !isRes);
        this.dom.viewListado.classList.toggle('hidden', isRes);
        document.getElementById('tabResumen').classList.toggle('active', isRes);
        document.getElementById('tabListado').classList.toggle('active', !isRes);
    }

    // --- Lógica de Negocio ---
    updateDashboard() {
        // ... (Lógica de filtrado y cálculo de KPIs del original adaptada)
        this.renderKPIs(0, 0, 0, 0); // Placeholder
    }

    renderKPIs(total, success, reject, use) {
        this.animateValue(this.dom.kpiTotal, total);
        this.animateValue(this.dom.kpiSuccess, success);
        this.animateValue(this.dom.kpiReject, reject);
        this.animateValue(this.dom.kpiUse, use);
    }

    animateValue(obj, end) {
        let start = parseInt(obj.textContent.replace(/,/g, '')) || 0;
        if (start === end) return;
        const duration = 1000;
        const startTime = performance.now();
        const step = (currentTime) => {
            const progress = Math.min((currentTime - startTime) / duration, 1);
            obj.textContent = Math.floor(start + (end - start) * progress).toLocaleString();
            if (progress < 1) requestAnimationFrame(step);
        };
        requestAnimationFrame(step);
    }

    // Helper para extraer valores dinámicos
    getVal(row, keyType) {
        const keys = Object.keys(row);
        const found = keys.find(k => this.DICT[keyType].some(term => k.toLowerCase().includes(term)));
        return found ? String(row[found] || '') : '';
    }
}

// Inicialización
document.addEventListener('DOMContentLoaded', () => {
    window.app = new WonektaApp();
});