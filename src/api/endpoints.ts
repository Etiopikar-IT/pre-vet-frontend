export const endpoints = {
  auth: {
    register: "/auth/users/",
    login: "/auth/jwt/create/",
    refresh: "/auth/jwt/refresh/",
    verify: "/auth/jwt/verify/",
    me: "/auth/users/me/",
    changePassword: "/auth/users/set_password/",
    resetPassword: "/auth/users/reset_password/",
    resetPasswordConfirm: "/auth/users/reset_password_confirm/",
  },
   aboutus: {
    vetHabeshaProfile: "/aboutus/vet-habesha-profile/",
    partners: "/aboutus/partners/",
  },

  accounts: {
    company: "/accounts/company/",
    jobSeeker: "/accounts/job-seeker/",
    notifications: "/accounts/notifications/",
    notificationsUnreadCount: "/accounts/notifications/unread_count/",
    notificationsMarkAllRead: "/accounts/notifications/mark_all_read/",
    publicTalentPool: "/accounts/public/talent-pool/",
    team: "/accounts/team/",
    faqs: "/accounts/faqs/",
    faqDetail: (id: number | string) => `/accounts/faqs/${id}/`,
    publicStats: "/accounts/public/stats/",
    publicTalentPoolCheck: "/accounts/public/talent-pool/check/",

  },

  jobs: {
    list: "/jobs/",
    detail: (id: number | string) => `/jobs/${id}/`,
  },

  applications: {
    list: "/applications/",
    detail: (id: number | string) => `/applications/${id}/`,
    // Anonymized shortlisted applicants (company-scoped)
    shortlisted: "/shortlisted-applicants/",
    shortlistedDetail: (id: number | string) =>
      `/shortlisted-applicants/${id}/`,
  },

  news: {
    list: "/news/",
    detail: (slug: string) => `/news/${slug}/`,
  },

  taxonomy: {
    sectors: "/taxonomy/sectors/",
    sectorDetail: (id: number | string) => `/taxonomy/sectors/${id}/`,
    categories: "/taxonomy/categories/",
    categoryDetail: (id: number | string) =>
      `/taxonomy/categories/${id}/`,
  },
  billing: {
    packages: "/billing/packages/",
    paymentMethods: "/billing/payment-methods/",
    requests: "/billing/requests/",
    requestDetail: (id: string) => `/billing/requests/${id}/`,
    uploadReceipt: (id: string) => `/billing/requests/${id}/upload-receipt/`,
  },
} as const;