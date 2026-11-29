export const ES_ADMIN_MESSAGES = {
  "nav.admin": "Administración",

  "admin.sidebar.brandSubtitle": "Administración",
  "admin.sidebar.backToApp": "Volver a la aplicación",
  "admin.sidebar.sectionMenu": "Menú",
  "admin.nav.users": "Usuarios",

  "admin.meta.title": "Administración",

  "admin.users.title": "Usuarios",
  "admin.users.subtitle":
    "Listado de usuarios del sistema (solo super administradores)",
  "admin.users.search": "Buscar por usuario o correo…",
  "admin.users.entity": "usuarios",
  "admin.users.table.username": "Usuario",
  "admin.users.table.email": "Correo",
  "admin.users.table.emailVerified": "Correo verificado",
  "admin.users.table.role": "Rol",
  "admin.users.table.active": "Activo",
  "admin.users.table.createdAt": "Creado",
  "admin.users.table.updatedAt": "Actualizado",
  "admin.users.table.empty": "No hay usuarios que coincidan.",
  "admin.users.table.actions": "Acciones",
  "admin.users.limit": "Por página",

  "admin.users.actions.viewDetail": "Ver detalle",
  "admin.users.actions.activate": "Activar",
  "admin.users.actions.deactivate": "Desactivar",
  "admin.users.actions.successActivated": "Usuario activado.",
  "admin.users.actions.successDeactivated": "Usuario desactivado.",
  "admin.users.actions.error": "No se pudo actualizar el estado del usuario.",

  "admin.users.detail.metaNotFound": "Usuario · Administración",
  "admin.users.detail.backToList": "Volver al listado",
  "admin.users.detail.section.title": "Datos del usuario",
  "admin.users.detail.section.description":
    "Información registrada en el sistema para esta cuenta.",
  "admin.users.fields.emailVerifiedAt": "Correo verificado",
  "admin.users.emailNotVerified": "No verificado",
  "admin.users.detail.notFoundMessage":
    "No se encontró ese usuario o ya no existe.",

  "admin.error.forbidden.title": "Acceso denegado",
  "admin.error.forbidden.message": "No tienes permisos para esta sección.",
  "admin.error.invalid.title": "Respuesta inválida",
  "admin.error.invalid.message":
    "El servidor devolvió un formato de datos no reconocido.",

  "admin.nav.invitations": "Invitaciones",
  "admin.invitations.title": "Invitaciones",
  "admin.invitations.subtitle":
    "Las cuentas se crean solo con un enlace de invitación de un solo uso.",
  "admin.invitations.create.title": "Invitar a una persona",
  "admin.invitations.create.email": "Correo de la persona",
  "admin.invitations.create.submit": "Crear enlace",
  "admin.invitations.link.hint":
    "Comparte este enlace con la persona. Solo se muestra ahora y caduca en 72 horas.",
  "admin.invitations.link.label": "Enlace de invitación",
  "admin.invitations.link.copy": "Copiar",
  "admin.invitations.link.copied": "Copiado",
  "admin.invitations.table.email": "Correo",
  "admin.invitations.table.status": "Estado",
  "admin.invitations.table.createdAt": "Creada",
  "admin.invitations.table.expiresAt": "Caduca",
  "admin.invitations.table.empty": "Todavía no hay invitaciones.",
  "admin.invitations.status.PENDING": "Pendiente",
  "admin.invitations.status.USED": "Usada",
  "admin.invitations.status.REVOKED": "Revocada",
  "admin.invitations.status.EXPIRED": "Caducada",
  "admin.invitations.revoke": "Revocar",
  "admin.invitations.revoked": "Invitación revocada.",
} as const

export const EN_ADMIN_MESSAGES = {
  "nav.admin": "Administration",

  "admin.sidebar.brandSubtitle": "Administration",
  "admin.sidebar.backToApp": "Back to app",
  "admin.sidebar.sectionMenu": "Menu",
  "admin.nav.users": "Users",

  "admin.meta.title": "Administration",

  "admin.users.title": "Users",
  "admin.users.subtitle": "System user list (super administrators only)",
  "admin.users.search": "Search by username or email…",
  "admin.users.entity": "users",
  "admin.users.table.username": "Username",
  "admin.users.table.email": "Email",
  "admin.users.table.emailVerified": "Email verified",
  "admin.users.table.role": "Role",
  "admin.users.table.active": "Active",
  "admin.users.table.createdAt": "Created",
  "admin.users.table.updatedAt": "Updated",
  "admin.users.table.empty": "No matching users.",
  "admin.users.table.actions": "Actions",
  "admin.users.limit": "Per page",

  "admin.users.actions.viewDetail": "View details",
  "admin.users.actions.activate": "Activate",
  "admin.users.actions.deactivate": "Deactivate",
  "admin.users.actions.successActivated": "User activated.",
  "admin.users.actions.successDeactivated": "User deactivated.",
  "admin.users.actions.error": "Could not update user status.",

  "admin.users.detail.metaNotFound": "User · Administration",
  "admin.users.detail.backToList": "Back to list",
  "admin.users.detail.section.title": "User details",
  "admin.users.detail.section.description":
    "Information stored in the system for this account.",
  "admin.users.fields.emailVerifiedAt": "Email verified",
  "admin.users.emailNotVerified": "Not verified",
  "admin.users.detail.notFoundMessage": "That user could not be found.",

  "admin.error.forbidden.title": "Access denied",
  "admin.error.forbidden.message":
    "You do not have permission for this section.",
  "admin.error.invalid.title": "Invalid response",
  "admin.error.invalid.message":
    "The server returned an unrecognized data format.",

  "admin.nav.invitations": "Invitations",
  "admin.invitations.title": "Invitations",
  "admin.invitations.subtitle":
    "Accounts are created only from a single-use invitation link.",
  "admin.invitations.create.title": "Invite someone",
  "admin.invitations.create.email": "Person's email",
  "admin.invitations.create.submit": "Create link",
  "admin.invitations.link.hint":
    "Share this link with the person. It is shown only now and expires in 72 hours.",
  "admin.invitations.link.label": "Invitation link",
  "admin.invitations.link.copy": "Copy",
  "admin.invitations.link.copied": "Copied",
  "admin.invitations.table.email": "Email",
  "admin.invitations.table.status": "Status",
  "admin.invitations.table.createdAt": "Created",
  "admin.invitations.table.expiresAt": "Expires",
  "admin.invitations.table.empty": "No invitations yet.",
  "admin.invitations.status.PENDING": "Pending",
  "admin.invitations.status.USED": "Used",
  "admin.invitations.status.REVOKED": "Revoked",
  "admin.invitations.status.EXPIRED": "Expired",
  "admin.invitations.revoke": "Revoke",
  "admin.invitations.revoked": "Invitation revoked.",
} as const

export const PT_ADMIN_MESSAGES = {
  "nav.admin": "Administração",

  "admin.sidebar.brandSubtitle": "Administração",
  "admin.sidebar.backToApp": "Voltar ao aplicativo",
  "admin.sidebar.sectionMenu": "Menu",
  "admin.nav.users": "Usuários",

  "admin.meta.title": "Administração",

  "admin.users.title": "Usuários",
  "admin.users.subtitle":
    "Lista de usuários do sistema (apenas super administradores)",
  "admin.users.search": "Buscar por usuário ou e-mail…",
  "admin.users.entity": "usuários",
  "admin.users.table.username": "Usuário",
  "admin.users.table.email": "E-mail",
  "admin.users.table.emailVerified": "E-mail verificado",
  "admin.users.table.role": "Função",
  "admin.users.table.active": "Ativo",
  "admin.users.table.createdAt": "Criado",
  "admin.users.table.updatedAt": "Atualizado",
  "admin.users.table.empty": "Nenhum usuário correspondente.",
  "admin.users.table.actions": "Ações",
  "admin.users.limit": "Por página",

  "admin.users.actions.viewDetail": "Ver detalhes",
  "admin.users.actions.activate": "Ativar",
  "admin.users.actions.deactivate": "Desativar",
  "admin.users.actions.successActivated": "Usuário ativado.",
  "admin.users.actions.successDeactivated": "Usuário desativado.",
  "admin.users.actions.error":
    "Não foi possível atualizar o estado do usuário.",

  "admin.users.detail.metaNotFound": "Usuário · Administração",
  "admin.users.detail.backToList": "Voltar à lista",
  "admin.users.detail.section.title": "Dados do usuário",
  "admin.users.detail.section.description":
    "Informações registradas no sistema para esta conta.",
  "admin.users.fields.emailVerifiedAt": "E-mail verificado",
  "admin.users.emailNotVerified": "Não verificado",
  "admin.users.detail.notFoundMessage": "Esse usuário não foi encontrado.",

  "admin.error.forbidden.title": "Acesso negado",
  "admin.error.forbidden.message": "Você não tem permissão para esta seção.",
  "admin.error.invalid.title": "Resposta inválida",
  "admin.error.invalid.message":
    "O servidor retornou um formato de dados não reconhecido.",

  "admin.nav.invitations": "Convites",
  "admin.invitations.title": "Convites",
  "admin.invitations.subtitle":
    "As contas são criadas apenas com um link de convite de uso único.",
  "admin.invitations.create.title": "Convidar uma pessoa",
  "admin.invitations.create.email": "E-mail da pessoa",
  "admin.invitations.create.submit": "Criar link",
  "admin.invitations.link.hint":
    "Compartilhe este link com a pessoa. Ele aparece só agora e expira em 72 horas.",
  "admin.invitations.link.label": "Link de convite",
  "admin.invitations.link.copy": "Copiar",
  "admin.invitations.link.copied": "Copiado",
  "admin.invitations.table.email": "E-mail",
  "admin.invitations.table.status": "Status",
  "admin.invitations.table.createdAt": "Criado",
  "admin.invitations.table.expiresAt": "Expira",
  "admin.invitations.table.empty": "Ainda não há convites.",
  "admin.invitations.status.PENDING": "Pendente",
  "admin.invitations.status.USED": "Usado",
  "admin.invitations.status.REVOKED": "Revogado",
  "admin.invitations.status.EXPIRED": "Expirado",
  "admin.invitations.revoke": "Revogar",
  "admin.invitations.revoked": "Convite revogado.",
} as const
