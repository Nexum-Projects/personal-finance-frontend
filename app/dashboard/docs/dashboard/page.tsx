import Link from "next/link"

import { PageContainer } from "@/components/display/containers/page-container"
import { PageHeader } from "@/components/display/page-header/page-header"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { DocImagePlaceholder } from "@/components/docs/doc-image-placeholder"
import { getServerI18n } from "@/utils/i18n/server"

type Copy = {
  back: string
  title: string
  desc: string
  placeholderDashboard: string
  purposeTitle: string
  purposeP1: string
  purposeP2: string
  controlsTitle: string
  controls: string[]
  cardsTitle: string
  cards: string[]
  placeholderCardsTitle: string
  placeholderCardsDesc: string
  chartsTitle: string
  trendsTitle: string
  trendsBullets: string[]
  placeholderTrendsTitle: string
  piesTitle: string
  piesBullets: string[]
  placeholderPieTitle: string
  balanceByAccountTitle: string
  balanceByAccountBullets: string[]
  placeholderBalanceTitle: string
  monthlyAnalyticsTitle: string
  monthlyAnalyticsBullets: string[]
  placeholderMonthlyTitle: string
  tipPrefix: string
  tipLinkText: string
  tipSuffix: string
}

export default async function DocsDashboardPage() {
  const { language } = await getServerI18n()

  const copy: Copy =
    language === "EN"
      ? {
          back: "Back to Documentation",
          title: "Module: Dashboard",
          desc: "Financial overview with metrics, charts and monthly budget analytics.",
          placeholderDashboard: "[IMAGE / GIF] Full dashboard",
          purposeTitle: "Purpose",
          purposeP1:
            "The Dashboard gives you a high-level view of your finances for a date range: total balance, income, expenses, savings, trends and distribution by categories/accounts.",
          purposeP2:
            "Use it to answer questions quickly: “How much did I spend this month?”, “Which categories consumed most money?”, “How is my balance distributed across accounts?” and “How has my net changed over time?”",
          controlsTitle: "Main controls",
          controls: [
            "Date range: affects all metrics and charts.",
            "Group by (trends): day, week, month or year.",
            "Currency and time zone: used to format amounts and dates based on your preferences.",
            "Auto refresh: when you change range or grouping, data updates automatically.",
          ],
          cardsTitle: "Cards (metrics)",
          cards: [
            "Total balance: sum of account balances (based on backend data).",
            "Income: total income in the selected range.",
            "Expenses: total expenses in the selected range.",
            "Accounts: number of active accounts.",
            "Savings: net indicator (income − expenses). If negative, it is shown in red.",
          ],
          placeholderCardsTitle: "[IMAGE / GIF] Dashboard cards",
          placeholderCardsDesc:
            "Suggestion: capture focused on the top metric cards.",
          chartsTitle: "Charts",
          trendsTitle: "Financial trends",
          trendsBullets: [
            "Income and expenses appear by default. Use the series controls to add net or savings.",
            "Open “View chart values” to read exact amounts for each period.",
            "Choose day, week, month or year to change how transactions are grouped.",
          ],
          placeholderTrendsTitle:
            "[IMAGE / GIF] Trend chart and series controls",
          piesTitle: "Expenses by category / Income by category",
          piesBullets: [
            "Bars rank categories by amount and show their percentage and transaction count.",
            "Expand the remaining categories when a list contains more than five.",
          ],
          placeholderPieTitle: "[IMAGE / GIF] Bars by category",
          balanceByAccountTitle: "Balance by account",
          balanceByAccountBullets: [
            "Select the accounts to include in the total.",
            "Negative balances extend to the left of zero and positive balances extend to the right.",
          ],
          placeholderBalanceTitle: "[IMAGE / GIF] Balances by account",
          monthlyAnalyticsTitle: "Monthly Budget Analytics",
          monthlyAnalyticsBullets: [
            "On mobile, select a year and month to see the balance and open “View budgets by category”.",
            "On desktop, compare months in the annual table and select a month to open its categories below.",
            "The accumulated savings total shows the closing amount for the last month in the selected year.",
          ],
          placeholderMonthlyTitle:
            "[IMAGE / GIF] Monthly overview and category budgets",
          tipPrefix: "Tip: if you want to go deeper into monthly budgets, see ",
          tipLinkText: "Monthly budgets",
          tipSuffix: ".",
        }
      : language === "PT"
        ? {
            back: "Voltar para Documentação",
            title: "Módulo: Painel",
            desc: "Resumo financeiro com métricas, gráficos e análise de orçamentos mensais.",
            placeholderDashboard: "[IMAGEM / GIF] Painel completo",
            purposeTitle: "Propósito",
            purposeP1:
              "O Painel te dá uma visão geral das suas finanças em um intervalo de datas: saldo total, receitas, despesas, poupança, tendências e distribuição por categorias/contas.",
            purposeP2:
              "Use para responder rápido: “Quanto gastei este mês?”, “Em quais categorias foi o dinheiro?”, “Como meu saldo se distribui entre contas?” e “Como meu líquido mudou ao longo do tempo?”",
            controlsTitle: "Controles principais",
            controls: [
              "Intervalo de datas: afeta todas as métricas e gráficos.",
              "Agrupar por (tendências): dia, semana, mês ou ano.",
              "Moeda e fuso horário: usados para formatar valores e datas conforme suas preferências.",
              "Atualização automática: ao mudar intervalo ou agrupamento, os dados são atualizados.",
            ],
            cardsTitle: "Cartões (métricas)",
            cards: [
              "Saldo total: soma dos saldos das contas (dados do backend).",
              "Receitas: total de receitas no intervalo selecionado.",
              "Despesas: total de despesas no intervalo selecionado.",
              "Contas: quantidade de contas ativas.",
              "Poupança: indicador líquido (receitas − despesas). Se negativo, aparece em vermelho.",
            ],
            placeholderCardsTitle: "[IMAGEM / GIF] Cartões do painel",
            placeholderCardsDesc:
              "Sugestão: captura focada nos cartões superiores.",
            chartsTitle: "Gráficos",
            trendsTitle: "Tendências financeiras",
            trendsBullets: [
              "Receitas e despesas aparecem por padrão. Use os controles de série para incluir o líquido ou a poupança.",
              "Abra “Ver valores do gráfico” para consultar os valores exatos de cada período.",
              "Escolha dia, semana, mês ou ano para alterar o agrupamento.",
            ],
            placeholderTrendsTitle:
              "[IMAGEM / GIF] Gráfico de tendências e controles de série",
            piesTitle: "Despesas por categoria / Receitas por categoria",
            piesBullets: [
              "As barras ordenam as categorias pelo valor e mostram percentual e quantidade de transações.",
              "Exiba as demais categorias quando a lista tiver mais de cinco.",
            ],
            placeholderPieTitle: "[IMAGEM / GIF] Barras por categoria",
            balanceByAccountTitle: "Saldo por conta",
            balanceByAccountBullets: [
              "Selecione as contas que devem entrar no total.",
              "Saldos negativos ficam à esquerda do zero e saldos positivos ficam à direita.",
            ],
            placeholderBalanceTitle: "[IMAGEM / GIF] Saldos por conta",
            monthlyAnalyticsTitle: "Análise de Orçamento Mensal",
            monthlyAnalyticsBullets: [
              "No celular, selecione o ano e o mês para ver o saldo e abrir “Ver orçamentos por categoria”.",
              "No computador, compare os meses na tabela anual e selecione um mês para ver as categorias abaixo.",
              "O total da poupança acumulada mostra o valor de fechamento do último mês do ano selecionado.",
            ],
            placeholderMonthlyTitle:
              "[IMAGEM / GIF] Resumo mensal e orçamentos por categoria",
            tipPrefix: "Dica: para aprofundar em orçamentos mensais, veja ",
            tipLinkText: "Orçamentos mensais",
            tipSuffix: ".",
          }
        : {
            back: "Regresar a Documentación",
            title: "Módulo: Dashboard",
            desc: "Resumen financiero con métricas, gráficas y analítica de presupuestos mensuales.",
            placeholderDashboard: "[IMAGEN / GIF] Dashboard completo",
            purposeTitle: "Propósito",
            purposeP1:
              "El Dashboard te da una vista general de tus finanzas en un rango de fechas: balance total, ingresos, gastos, ahorros, tendencias y distribución por categorías/cuentas.",
            purposeP2:
              "Úsalo para responder rápidamente: “¿Cuánto gasté este mes?”, “¿En qué categorías se fue el dinero?”, “¿Cómo se distribuye mi balance entre cuentas?” y “¿Cómo ha cambiado mi neto en el tiempo?”.",
            controlsTitle: "Controles principales",
            controls: [
              "Rango de fechas: afecta todas las métricas y gráficas del dashboard.",
              "Agrupar por (tendencias): día, semana, mes o año.",
              "Moneda y zona horaria: se usan para formatear montos y fechas según tus preferencias.",
              "Actualización automática: al cambiar rango o agrupación, se recarga la información.",
            ],
            cardsTitle: "Tarjetas (métricas)",
            cards: [
              "Balance total: suma de balances de tus cuentas (según datos del backend).",
              "Ingresos: total de ingresos en el rango seleccionado.",
              "Gastos: total de gastos en el rango seleccionado.",
              "Cuentas: cantidad de cuentas activas.",
              "Ahorros: indicador neto (ingresos − gastos). Si es negativo, se muestra en rojo.",
            ],
            placeholderCardsTitle: "[IMAGEN / GIF] Tarjetas del dashboard",
            placeholderCardsDesc:
              "Sugerencia: captura enfocada en las tarjetas de métricas superiores.",
            chartsTitle: "Gráficas",
            trendsTitle: "Tendencias financieras",
            trendsBullets: [
              "Ingresos y gastos aparecen al inicio. Usa los controles de serie para añadir el neto o los ahorros.",
              "Abre «Ver valores del gráfico» para consultar los importes exactos de cada período.",
              "Elige día, semana, mes o año para cambiar la agrupación.",
            ],
            placeholderTrendsTitle:
              "[IMAGEN / GIF] Tendencias y controles de serie",
            piesTitle: "Gastos por categoría / Ingresos por categoría",
            piesBullets: [
              "Las barras ordenan las categorías por importe y muestran el porcentaje y la cantidad de transacciones.",
              "Expande las categorías restantes si la lista tiene más de cinco.",
            ],
            placeholderPieTitle: "[IMAGEN / GIF] Barras por categoría",
            balanceByAccountTitle: "Balance por cuenta",
            balanceByAccountBullets: [
              "Selecciona las cuentas que quieras incluir en el total.",
              "Los saldos negativos se muestran a la izquierda del cero y los positivos a la derecha.",
            ],
            placeholderBalanceTitle: "[IMAGEN / GIF] Saldos por cuenta",
            monthlyAnalyticsTitle: "Analítica de Presupuesto Mensual",
            monthlyAnalyticsBullets: [
              "En móvil, selecciona el año y el mes para ver el balance y abrir «Ver presupuestos por categoría».",
              "En escritorio, compara los meses en la tabla anual y selecciona un mes para ver sus categorías debajo.",
              "El total del ahorro acumulado muestra el saldo de cierre del último mes del año seleccionado.",
            ],
            placeholderMonthlyTitle:
              "[IMAGEN / GIF] Resumen mensual y presupuestos por categoría",
            tipPrefix:
              "Tip: si quieres profundizar en presupuestos mensuales, revisa ",
            tipLinkText: "Presupuestos mensuales",
            tipSuffix: ".",
          }

  return (
    <PageContainer>
      <PageHeader
        backTo={{ href: "/dashboard/docs", label: copy.back }}
        title={copy.title}
        description={copy.desc}
      />

      <DocImagePlaceholder title={copy.placeholderDashboard} />

      <Card>
        <CardHeader>
          <CardTitle>{copy.purposeTitle}</CardTitle>
        </CardHeader>
        <CardContent className="space-y-2 text-sm">
          <p>{copy.purposeP1}</p>
          <p>{copy.purposeP2}</p>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>{copy.controlsTitle}</CardTitle>
        </CardHeader>
        <CardContent className="space-y-3 text-sm">
          <ul className="list-disc space-y-2 pl-5">
            {copy.controls.map((c) => (
              <li key={c}>{c}</li>
            ))}
          </ul>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>{copy.cardsTitle}</CardTitle>
        </CardHeader>
        <CardContent className="space-y-3 text-sm">
          <ul className="list-disc space-y-2 pl-5">
            {copy.cards.map((c) => (
              <li key={c}>{c}</li>
            ))}
          </ul>
          <DocImagePlaceholder
            title={copy.placeholderCardsTitle}
            description={copy.placeholderCardsDesc}
          />
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>{copy.chartsTitle}</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4 text-sm">
          <div>
            <b>{copy.trendsTitle}</b>
            <ul className="mt-2 list-disc space-y-1 pl-5">
              {copy.trendsBullets.map((b) => (
                <li key={b}>{b}</li>
              ))}
            </ul>
            <DocImagePlaceholder
              className="mt-3"
              title={copy.placeholderTrendsTitle}
            />
          </div>

          <div>
            <b>{copy.piesTitle}</b>
            <ul className="mt-2 list-disc space-y-1 pl-5">
              {copy.piesBullets.map((b) => (
                <li key={b}>{b}</li>
              ))}
            </ul>
            <DocImagePlaceholder
              className="mt-3"
              title={copy.placeholderPieTitle}
            />
          </div>

          <div>
            <b>{copy.balanceByAccountTitle}</b>
            <ul className="mt-2 list-disc space-y-1 pl-5">
              {copy.balanceByAccountBullets.map((b) => (
                <li key={b}>{b}</li>
              ))}
            </ul>
            <DocImagePlaceholder
              className="mt-3"
              title={copy.placeholderBalanceTitle}
            />
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>{copy.monthlyAnalyticsTitle}</CardTitle>
        </CardHeader>
        <CardContent className="space-y-3 text-sm">
          <ul className="list-disc space-y-2 pl-5">
            {copy.monthlyAnalyticsBullets.map((b) => (
              <li key={b}>{b}</li>
            ))}
          </ul>
          <DocImagePlaceholder title={copy.placeholderMonthlyTitle} />
        </CardContent>
      </Card>

      <div className="text-sm text-muted-foreground">
        {copy.tipPrefix}
        <Link
          className="underline underline-offset-4"
          href="/dashboard/docs/monthly-budgets"
        >
          {copy.tipLinkText}
        </Link>
        {copy.tipSuffix}
      </div>
    </PageContainer>
  )
}
