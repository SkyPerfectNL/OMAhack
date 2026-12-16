import type { ProjectPlan } from "../types/project";

interface ProjectCalculationProps {
  plan: ProjectPlan;
}

function formatMoney(value: number | null, currency: string): string {
  if (value === null) return "Не рассчитано";

  return new Intl.NumberFormat("ru-BY", {
    style: "currency",
    currency,
    maximumFractionDigits: 2,
  }).format(value);
}

function quantityLabel(
  quantity: number | null,
  minimum: number | null,
  maximum: number | null,
  unit: string,
): string {
  if (quantity !== null) return `${quantity} ${unit}`;
  if (minimum !== null && maximum !== null) return `от ${minimum} до ${maximum} ${unit}`;
  return "Количество не рассчитано";
}

function priceStatusLabel(status: string | undefined): string {
  if (status === "known") return "Цена подтверждена";
  if (status === "unverified") return "Цена не подтверждена";
  return "Цена не указана";
}

function availabilityLabel(status: string | undefined): string {
  if (status === "in_stock") return "Есть в наличии";
  if (status === "out_of_stock") return "Нет в наличии";
  return "Наличие не подтверждено";
}

export function ProjectCalculation({ plan }: ProjectCalculationProps) {
  const estimateLabel = plan.estimate.status === "complete"
    ? "Полная смета"
    : plan.estimate.status === "partial"
      ? "Предварительная смета"
      : "Недостаточно данных";

  return (
    <section className="wizard-calculation-section" aria-labelledby="calculation-title">
      <div className="wizard-section-title">
        <h2 id="calculation-title">Расчёт проекта</h2>
        <p>{estimateLabel}. Итоговая стоимость показывается только для подтверждённых цен и рассчитанных количеств.</p>
      </div>

      <div className="wizard-calculation-summary">
        <div>
          <span>Площадь пола</span>
          <strong>{plan.floorAreaM2.toLocaleString("ru-BY")} м²</strong>
        </div>
        <div>
          <span>Площадь стен</span>
          <strong>{plan.wallAreaM2.toLocaleString("ru-BY")} м²</strong>
        </div>
        <div>
          <span>Подтверждённая сумма</span>
          <strong>{formatMoney(plan.estimate.total, plan.estimate.currency)}</strong>
        </div>
        <div>
          <span>Ориентир по каталогу</span>
          <strong>{formatMoney(plan.estimate.indicativeSubtotal, plan.estimate.currency)}</strong>
        </div>
      </div>

      {plan.warnings.length > 0 && (
        <div className="wizard-calculation-warnings" role="status">
          <strong>Что нужно учесть</strong>
          <ul>
            {plan.warnings.map((warning) => <li key={warning}>{warning}</li>)}
          </ul>
        </div>
      )}

      <div className="wizard-calculation-grid">
        <section className="wizard-panel">
          <div className="wizard-section-title">
            <h3>Этапы работ</h3>
            <p>Последовательность зависит от выбранного типа ремонта и состояния стен.</p>
          </div>
          <ol className="wizard-calculation-steps">
            {plan.steps.map((step, index) => (
              <li key={step.id}>
                <span className="wizard-calculation-step-number">{index + 1}</span>
                <div>
                  <strong>{step.title}</strong>
                  <p>{step.description}</p>
                </div>
              </li>
            ))}
          </ol>
        </section>

        <section className="wizard-panel">
          <div className="wizard-section-title">
            <h3>Материалы из каталога OMA</h3>
            <p>Количество и стоимость указаны только там, где исходных характеристик достаточно.</p>
          </div>

          {plan.materials.length === 0 ? (
            <p className="wizard-calculation-empty">Подходящие товары по выбранной задаче не найдены.</p>
          ) : (
            <div className="wizard-calculation-materials">
              {plan.materials.map((item) => (
                <article className="wizard-calculation-material" key={item.materialId}>
                  <div className="wizard-calculation-material-main">
                    <strong>{item.name}</strong>
                    <span>{quantityLabel(item.quantity, item.quantityMin, item.quantityMax, item.unit)}</span>
                    <small>{priceStatusLabel(item.priceStatus)} · {availabilityLabel(item.availabilityStatus)}</small>
                    {item.note && <small>{item.note}</small>}
                  </div>
                  <div className="wizard-calculation-material-price">
                    <strong>
                      {item.totalPrice !== null
                        ? formatMoney(item.totalPrice, plan.estimate.currency)
                        : item.totalPriceMin !== null && item.totalPriceMax !== null
                          ? item.totalPriceMin === item.totalPriceMax
                            ? formatMoney(item.totalPriceMin, plan.estimate.currency)
                            : `${formatMoney(item.totalPriceMin, plan.estimate.currency)} – ${formatMoney(item.totalPriceMax, plan.estimate.currency)}`
                          : "Нет суммы"}
                    </strong>
                    <span>за позицию</span>
                  </div>
                </article>
              ))}
            </div>
          )}
        </section>
      </div>
    </section>
  );
}
