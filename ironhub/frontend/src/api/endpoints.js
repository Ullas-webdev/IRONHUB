import api from './axios';

// ── Auth ─────────────────────────────────────────────────────
export const authApi = {
  login:    (data)  => api.post('/auth/login',    data),
  register: (data)  => api.post('/auth/register', data),
  me:       ()      => api.get('/auth/me'),
};

// ── Members ──────────────────────────────────────────────────
export const membersApi = {
  getAll:   ()          => api.get('/members'),
  getMe:    ()          => api.get('/members/me'),
  getOne:   (id)        => api.get(`/members/${id}`),
  update:   (id, data)  => api.put(`/members/${id}`, data),
  remove:   (id)        => api.delete(`/members/${id}`),
  renew:    (id, data)  => api.post(`/members/${id}/renew`, data),
};

// ── Trainers ─────────────────────────────────────────────────
export const trainersApi = {
  getAll:      ()         => api.get('/trainers'),
  getMe:       ()         => api.get('/trainers/me'),
  getOne:      (id)       => api.get(`/trainers/${id}`),
  update:      (id, data) => api.put(`/trainers/${id}`, data),
  setSchedule: (id, data) => api.post(`/trainers/${id}/schedule`, data),
};

// ── Workouts ─────────────────────────────────────────────────
export const workoutsApi = {
  getMemberPlans: (memberId)  => api.get(`/workouts/member/${memberId}`),
  createPlan:     (data)      => api.post('/workouts', data),
  deletePlan:     (id)        => api.delete(`/workouts/${id}`),
  getProgress:    (memberId)  => api.get(`/workouts/progress/${memberId}`),
  logProgress:    (data)      => api.post('/workouts/progress', data),
};

// ── Attendance ───────────────────────────────────────────────
export const attendanceApi = {
  checkIn:    (memberId)  => api.post('/attendance/checkin', { memberId }),
  checkOut:   (id)        => api.put(`/attendance/checkout/${id}`),
  getToday:   ()          => api.get('/attendance/today'),
  getStats:   (memberId)  => api.get(`/attendance/stats/${memberId}`),
  getHistory: (memberId, params) => api.get(`/attendance/member/${memberId}`, { params }),
};

// ── Payments ─────────────────────────────────────────────────
export const paymentsApi = {
  getAll:     (params)    => api.get('/payments', { params }),
  getSummary: ()          => api.get('/payments/summary'),
  getMember:  (memberId)  => api.get(`/payments/member/${memberId}`),
  markPaid:   (id, data)  => api.put(`/payments/${id}/pay`, data),
  remind:     (id)        => api.post(`/payments/remind/${id}`),
};

// ── Stats ─────────────────────────────────────────────────────
export const statsApi = {
  getOverview:    ()          => api.get('/stats/overview'),
  getTrainerStats:(trainerId) => api.get(`/stats/trainer/${trainerId}`),
};

// ── Plans ─────────────────────────────────────────────────────
export const plansApi = {
  getAll:  ()         => api.get('/plans'),
  getOne:  (id)       => api.get(`/plans/${id}`),
  create:  (data)     => api.post('/plans', data),
  update:  (id, data) => api.put(`/plans/${id}`, data),
  remove:  (id)       => api.delete(`/plans/${id}`),
};
