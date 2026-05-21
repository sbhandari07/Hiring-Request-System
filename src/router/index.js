import { createRouter, createWebHashHistory } from 'vue-router'

const routes = [
    {
        path: '/',
        name: 'Home',
        component: () => import('../pages/requester/RequesterDashboard.vue')
    },
    {
        path: '/my-requests',
        component: () => import('../pages/requester/RequesterDashboard.vue')
    },
    {
        path: '/requester-dashboard',
        component: () => import('../pages/requester/RequesterHomeDashboard.vue')
    },
    {
        path: '/hr-dashboard',
        name: 'HRDashboard',
        component: () => import('../pages/hr/HRDashboard.vue')
    },
    {
        path: '/finance-dashboard',
        name: 'Finance Dashboard',
        component: () => import('../pages/finance/FinanceDashboard.vue')
    },
    {
        path: '/reports',
        component: () => import('../pages/reports/ReportsInsights.vue')
    }
]

const router = createRouter({
    history: createWebHashHistory(),
    routes
})

export default router