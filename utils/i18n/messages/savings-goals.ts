export const ES_SAVINGS_GOALS_MESSAGES = {
  "savingsGoals.title": "Metas de ahorro",
  "savingsGoals.subtitle":
    "Cuánto llevas para cada meta y cuándo la alcanzarás a tu ritmo actual",
  "savingsGoals.new": "Nueva meta",
  "savingsGoals.newTitle": "Nueva meta de ahorro",
  "savingsGoals.editTitle": "Editar meta",
  "savingsGoals.backToList": "Volver a metas",
  "savingsGoals.errorLoad":
    "Por ahora no podemos mostrar tus metas. Inténtalo de nuevo en unos minutos.",
  "savingsGoals.errorSave": "No se pudo guardar la meta",
  "savingsGoals.errorAction": "No se pudo actualizar la meta",
  "savingsGoals.empty": "No hay metas que mostrar",
  "savingsGoals.emptyActive":
    "Crea tu primera meta para ver cuánto te falta y cuándo la alcanzarás.",
  "savingsGoals.filter.ACTIVE": "Activas",
  "savingsGoals.filter.ACHIEVED": "Cumplidas",
  "savingsGoals.filter.CANCELLED": "Canceladas",
  "savingsGoals.filter.ALL": "Todas",
  "savingsGoals.status.ACTIVE": "Activa",
  "savingsGoals.status.ACHIEVED": "Cumplida",
  "savingsGoals.status.CANCELLED": "Cancelada",
  "savingsGoals.progress": "{allocated} de {target}",
  "savingsGoals.percent": "{percent} %",
  "savingsGoals.reachable": "Lo ahorrado ya cubre esta meta",
  "savingsGoals.projection":
    "A este ritmo la alcanzas en {months} meses ({date})",
  "savingsGoals.projectionOne":
    "A este ritmo la alcanzas el próximo mes ({date})",
  "savingsGoals.noProjection": "Al ritmo actual no se alcanza",
  "savingsGoals.ahead": "{months} meses antes de tu fecha",
  "savingsGoals.behind": "{months} meses después de tu fecha",
  "savingsGoals.onTime": "Justo en tu fecha",
  "savingsGoals.rate":
    "Ritmo de ahorro: {amount} al mes (promedio de los últimos 6 meses cerrados)",
  "savingsGoals.priority": "Prioridad {priority}",
  "savingsGoals.accounts": "Cuentas: {names}",
  "savingsGoals.actions.edit": "Editar",
  "savingsGoals.actions.achieve": "Marcar como cumplida",
  "savingsGoals.actions.cancel": "Cancelar meta",
  "savingsGoals.actions.delete": "Eliminar",
  "savingsGoals.confirm.achieve":
    "«{name}» dejará de tomar dinero de tus cuentas y quedará como cumplida.",
  "savingsGoals.confirm.cancel":
    "«{name}» dejará de tomar dinero de tus cuentas y quedará en el historial como cancelada.",
  "savingsGoals.confirm.delete": "Se eliminará «{name}».",
  "savingsGoals.confirm.confirm": "Confirmar",
  "savingsGoals.confirm.back": "Volver",
  "savingsGoals.toast.saved": "Meta guardada",
  "savingsGoals.toast.achieved": "Meta cumplida",
  "savingsGoals.toast.cancelled": "Meta cancelada",
  "savingsGoals.toast.deleted": "Meta eliminada",
  "savingsGoals.form.sectionTitle": "Meta",
  "savingsGoals.form.sectionDesc": "Qué quieres lograr y cuánto necesitas.",
  "savingsGoals.form.name.label": "Nombre",
  "savingsGoals.form.name.placeholder": "Por ejemplo, carro",
  "savingsGoals.form.target.label": "Objetivo",
  "savingsGoals.form.target.desc": "Monto que necesitas en {currency}.",
  "savingsGoals.form.targetDate.label": "Fecha deseada (opcional)",
  "savingsGoals.form.targetDate.desc":
    "Te diremos si vas adelantado o atrasado.",
  "savingsGoals.form.priority.label": "Prioridad (opcional)",
  "savingsGoals.form.priority.desc":
    "1 es la primera en recibir lo ahorrado. Si la dejas vacía, va al final.",
  "savingsGoals.form.accountsTitle": "Cuentas",
  "savingsGoals.form.accountsDesc":
    "El saldo de estas cuentas cuenta para la meta. Si varias metas comparten una cuenta, el dinero se reparte por prioridad.",
  "savingsGoals.home.title": "Metas de ahorro",
  "savingsGoals.home.viewAll": "Ver todas",
} as const

export const EN_SAVINGS_GOALS_MESSAGES: Record<
  keyof typeof ES_SAVINGS_GOALS_MESSAGES,
  string
> = {
  "savingsGoals.title": "Savings goals",
  "savingsGoals.subtitle":
    "How much you have for each goal and when you will reach it at your current pace",
  "savingsGoals.new": "New goal",
  "savingsGoals.newTitle": "New savings goal",
  "savingsGoals.editTitle": "Edit goal",
  "savingsGoals.backToList": "Back to goals",
  "savingsGoals.errorLoad":
    "We cannot show your goals right now. Please try again in a few minutes.",
  "savingsGoals.errorSave": "The goal could not be saved",
  "savingsGoals.errorAction": "The goal could not be updated",
  "savingsGoals.empty": "There are no goals to show",
  "savingsGoals.emptyActive":
    "Create your first goal to see how much is left and when you will reach it.",
  "savingsGoals.filter.ACTIVE": "Active",
  "savingsGoals.filter.ACHIEVED": "Achieved",
  "savingsGoals.filter.CANCELLED": "Cancelled",
  "savingsGoals.filter.ALL": "All",
  "savingsGoals.status.ACTIVE": "Active",
  "savingsGoals.status.ACHIEVED": "Achieved",
  "savingsGoals.status.CANCELLED": "Cancelled",
  "savingsGoals.progress": "{allocated} of {target}",
  "savingsGoals.percent": "{percent} %",
  "savingsGoals.reachable": "Your savings already cover this goal",
  "savingsGoals.projection":
    "At this pace you reach it in {months} months ({date})",
  "savingsGoals.projectionOne": "At this pace you reach it next month ({date})",
  "savingsGoals.noProjection": "Not reachable at the current pace",
  "savingsGoals.ahead": "{months} months before your date",
  "savingsGoals.behind": "{months} months after your date",
  "savingsGoals.onTime": "Right on your date",
  "savingsGoals.rate":
    "Savings pace: {amount} per month (average of the last 6 closed months)",
  "savingsGoals.priority": "Priority {priority}",
  "savingsGoals.accounts": "Accounts: {names}",
  "savingsGoals.actions.edit": "Edit",
  "savingsGoals.actions.achieve": "Mark as achieved",
  "savingsGoals.actions.cancel": "Cancel goal",
  "savingsGoals.actions.delete": "Delete",
  "savingsGoals.confirm.achieve":
    "“{name}” will stop taking money from your accounts and will be marked as achieved.",
  "savingsGoals.confirm.cancel":
    "“{name}” will stop taking money from your accounts and will stay in the history as cancelled.",
  "savingsGoals.confirm.delete": "“{name}” will be deleted.",
  "savingsGoals.confirm.confirm": "Confirm",
  "savingsGoals.confirm.back": "Back",
  "savingsGoals.toast.saved": "Goal saved",
  "savingsGoals.toast.achieved": "Goal achieved",
  "savingsGoals.toast.cancelled": "Goal cancelled",
  "savingsGoals.toast.deleted": "Goal deleted",
  "savingsGoals.form.sectionTitle": "Goal",
  "savingsGoals.form.sectionDesc":
    "What you want to achieve and how much you need.",
  "savingsGoals.form.name.label": "Name",
  "savingsGoals.form.name.placeholder": "For example, car",
  "savingsGoals.form.target.label": "Target",
  "savingsGoals.form.target.desc": "Amount you need in {currency}.",
  "savingsGoals.form.targetDate.label": "Target date (optional)",
  "savingsGoals.form.targetDate.desc":
    "We will tell you if you are ahead or behind.",
  "savingsGoals.form.priority.label": "Priority (optional)",
  "savingsGoals.form.priority.desc":
    "1 is the first to receive your savings. Leave it empty to put it last.",
  "savingsGoals.form.accountsTitle": "Accounts",
  "savingsGoals.form.accountsDesc":
    "The balance of these accounts counts towards the goal. If several goals share an account, the money is split by priority.",
  "savingsGoals.home.title": "Savings goals",
  "savingsGoals.home.viewAll": "View all",
}

export const PT_SAVINGS_GOALS_MESSAGES: Record<
  keyof typeof ES_SAVINGS_GOALS_MESSAGES,
  string
> = {
  "savingsGoals.title": "Metas de poupança",
  "savingsGoals.subtitle":
    "Quanto você já tem para cada meta e quando vai alcançá-la no ritmo atual",
  "savingsGoals.new": "Nova meta",
  "savingsGoals.newTitle": "Nova meta de poupança",
  "savingsGoals.editTitle": "Editar meta",
  "savingsGoals.backToList": "Voltar às metas",
  "savingsGoals.errorLoad":
    "No momento não conseguimos mostrar suas metas. Tente novamente em alguns minutos.",
  "savingsGoals.errorSave": "Não foi possível salvar a meta",
  "savingsGoals.errorAction": "Não foi possível atualizar a meta",
  "savingsGoals.empty": "Não há metas para mostrar",
  "savingsGoals.emptyActive":
    "Crie sua primeira meta para ver quanto falta e quando você vai alcançá-la.",
  "savingsGoals.filter.ACTIVE": "Ativas",
  "savingsGoals.filter.ACHIEVED": "Cumpridas",
  "savingsGoals.filter.CANCELLED": "Canceladas",
  "savingsGoals.filter.ALL": "Todas",
  "savingsGoals.status.ACTIVE": "Ativa",
  "savingsGoals.status.ACHIEVED": "Cumprida",
  "savingsGoals.status.CANCELLED": "Cancelada",
  "savingsGoals.progress": "{allocated} de {target}",
  "savingsGoals.percent": "{percent} %",
  "savingsGoals.reachable": "O que você poupou já cobre esta meta",
  "savingsGoals.projection":
    "Neste ritmo você a alcança em {months} meses ({date})",
  "savingsGoals.projectionOne":
    "Neste ritmo você a alcança no próximo mês ({date})",
  "savingsGoals.noProjection": "Não é alcançável no ritmo atual",
  "savingsGoals.ahead": "{months} meses antes da sua data",
  "savingsGoals.behind": "{months} meses depois da sua data",
  "savingsGoals.onTime": "Exatamente na sua data",
  "savingsGoals.rate":
    "Ritmo de poupança: {amount} por mês (média dos últimos 6 meses fechados)",
  "savingsGoals.priority": "Prioridade {priority}",
  "savingsGoals.accounts": "Contas: {names}",
  "savingsGoals.actions.edit": "Editar",
  "savingsGoals.actions.achieve": "Marcar como cumprida",
  "savingsGoals.actions.cancel": "Cancelar meta",
  "savingsGoals.actions.delete": "Excluir",
  "savingsGoals.confirm.achieve":
    "“{name}” deixará de usar o dinheiro das suas contas e ficará como cumprida.",
  "savingsGoals.confirm.cancel":
    "“{name}” deixará de usar o dinheiro das suas contas e ficará no histórico como cancelada.",
  "savingsGoals.confirm.delete": "“{name}” será excluída.",
  "savingsGoals.confirm.confirm": "Confirmar",
  "savingsGoals.confirm.back": "Voltar",
  "savingsGoals.toast.saved": "Meta salva",
  "savingsGoals.toast.achieved": "Meta cumprida",
  "savingsGoals.toast.cancelled": "Meta cancelada",
  "savingsGoals.toast.deleted": "Meta excluída",
  "savingsGoals.form.sectionTitle": "Meta",
  "savingsGoals.form.sectionDesc": "O que você quer alcançar e quanto precisa.",
  "savingsGoals.form.name.label": "Nome",
  "savingsGoals.form.name.placeholder": "Por exemplo, carro",
  "savingsGoals.form.target.label": "Objetivo",
  "savingsGoals.form.target.desc": "Valor que você precisa em {currency}.",
  "savingsGoals.form.targetDate.label": "Data desejada (opcional)",
  "savingsGoals.form.targetDate.desc":
    "Diremos se você está adiantado ou atrasado.",
  "savingsGoals.form.priority.label": "Prioridade (opcional)",
  "savingsGoals.form.priority.desc":
    "1 é a primeira a receber o que você poupou. Se deixar vazia, vai para o final.",
  "savingsGoals.form.accountsTitle": "Contas",
  "savingsGoals.form.accountsDesc":
    "O saldo destas contas conta para a meta. Se várias metas compartilham uma conta, o dinheiro é dividido por prioridade.",
  "savingsGoals.home.title": "Metas de poupança",
  "savingsGoals.home.viewAll": "Ver todas",
}
