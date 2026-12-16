import type { ProjectPlan } from "../types/project";

import {
  ArrowRight,
  CalendarDays,
  Check,
  ChevronDown,
  ClipboardList,
  Clock3,
  Download,
  Package,
  Pencil,
  Plus,
  Sparkles,
  Users,
  WalletCards,
} from "lucide-react";

type WizardStep = "task" | "params" | "style";

interface ProjectDashboardProps {
  activeTab: string;
  isDownloaded: boolean;
  onDownload: () => void;
  onOpenWizard: (step?: WizardStep) => void;
  onTabChange: (tab: string) => void;
  onToggleStages: () => void;
  projectPlan: ProjectPlan | null;
  projectTitle: string;
  roomSummary: string;
  selectedStyle: string;
  showAllStages: boolean;
}

const bathroomImage =
  "https://images.pexels.com/photos/7546608/pexels-photo-7546608.jpeg?auto=compress&cs=tinysrgb&h=650&w=940";
const roomImage =
  "https://images.pexels.com/photos/7166624/pexels-photo-7166624.jpeg?auto=compress&cs=tinysrgb&h=650&w=940";

function formatMoney(value: number): string {
  return new Intl.NumberFormat("ru-BY", {
    style: "currency",
    currency: "BYN",
    maximumFractionDigits: 2,
  }).format(value);
}

const stages = [
  { number: "01", title: "Подготовка помещения", date: "Перед началом работ", status: "next" },
  { number: "02", title: "Проверка основания", date: "После замеров", status: "next" },
  { number: "03", title: "Подбор материалов", date: "До закупки", status: "next" },
  { number: "04", title: "Основные работы", date: "По плану проекта", status: "next" },
  { number: "05", title: "Проверка результата", date: "После ремонта", status: "next" },
];

export function ProjectDashboard({
  activeTab,
  isDownloaded,
  onDownload,
  onOpenWizard,
  onTabChange,
  onToggleStages,
  projectPlan,
  projectTitle,
  roomSummary,
  selectedStyle,
  showAllStages,
}: ProjectDashboardProps) {
  const confirmedTotal = projectPlan?.estimate.total ?? null;
  const indicativeTotal = projectPlan?.estimate.indicativeSubtotal ?? null;
  const costLabel = confirmedTotal !== null
    ? formatMoney(confirmedTotal)
    : indicativeTotal !== null
      ? `≈ ${formatMoney(indicativeTotal)}`
      : "Нет сметы";
  const costNote = confirmedTotal !== null
    ? "Стоимость по подтверждённым данным"
    : indicativeTotal !== null
      ? "Ориентир, цену нужно проверить"
      : "Рассчитайте материалы после заполнения параметров";

  return (
              <div className="page-wrap">
                <section className="hero-heading">
                  <div>
                    <div className="eyebrow"><span className="orange-dot" /> ЧЕРНОВИК ПРОЕКТА</div>
                    <h1>{projectTitle}</h1>
                    <p>{roomSummary}</p>
                  </div>
                  <div className="hero-actions">
                    <button className="outline-button" onClick={onDownload} type="button">
                      {isDownloaded ? <Check size={16} /> : <Download size={16} />}{isDownloaded ? 'Скачать ещё раз' : 'Скачать план'}
                    </button>
                    <button className="primary-button" onClick={() => onOpenWizard('task')} type="button"><Pencil size={16} /> Изменить проект</button>
                  </div>
                </section>
    
                <section className="summary-grid">
                  <div className="summary-card progress-card">
                    <div className="summary-label"><ClipboardList size={17} /> Прогресс проекта</div>
                    <div className="progress-row"><strong>Черновик</strong><span>5 этапов запланировано</span></div>
                    <div className="progress-bar"><span style={{ width: '0%' }} /></div>
                    <div className="progress-meta"><span>Статус <b>Не начат</b></span><span>Сроки <b>Не заданы</b></span></div>
                  </div>
                  <div className="summary-card">
                    <div className="summary-label"><WalletCards size={17} /> Стоимость проекта</div>
                    <strong className="summary-price">{costLabel}</strong>
                    <span className="summary-note">{costNote}</span>
                    <button className="text-link" onClick={() => onOpenWizard('task')} type="button">Рассчитать проект <ArrowRight size={14} /></button>
                  </div>
                  <div className="summary-card specialist-card">
                    <div className="summary-label"><Users size={17} /> Ваш специалист</div>
                    <div className="specialist-info"><div className="avatar avatar-specialist">?</div><div><strong>Специалист не выбран</strong><span>Выбор после уточнения работ</span></div></div>
                    <button className="text-link" onClick={() => onTabChange('Услуги')} type="button">Услуги специалистов <ArrowRight size={14} /></button>
                  </div>
                </section>
    
                <div className="content-grid">
                  <section className="main-column">
                    <div className="section-heading">
                      <div><h2>План работ</h2><p>Этапы и сроки уточняются после расчёта проекта.</p></div>
                      <button className="more-button" type="button" aria-label="Дополнительные действия">•••</button>
                    </div>
                    <div className="tabs">
                      {['План работ', 'Материалы', 'Услуги', 'Смета'].map((tab) => <button type="button" key={tab} className={activeTab === tab ? 'active' : ''} onClick={() => onTabChange(tab)}>{tab}</button>)}
                    </div>
                    {activeTab === 'План работ' && <div className="plan-layout">
                      <div className="stage-list">
                        {(showAllStages ? stages : stages.slice(0, 4)).map((stage) => <div className={`stage-item ${stage.status}`} key={stage.number}>
                          <div className="stage-marker">{stage.status === 'done' ? <Check size={13} /> : stage.number}</div>
                          <div className="stage-copy"><strong>{stage.title}</strong><span><CalendarDays size={13} />{stage.date}</span></div>
                          {stage.status === 'done' && <span className="stage-status">Готово</span>}
                          {stage.status === 'active' && <span className="stage-status active-status">Сейчас</span>}
                        </div>)}
                        <button className="show-more" onClick={() => onToggleStages()} type="button">{showAllStages ? 'Свернуть' : 'Показать все этапы'} <ChevronDown size={14} className={showAllStages ? 'rotate' : ''} /></button>
                      </div>
                      <div className="project-preview">
                        <div className="preview-image"><img src={bathroomImage} alt="Демонстрационная визуализация ванной комнаты" /><span className="image-label"><Sparkles size={13} /> Визуализация</span></div>
                        <div className="preview-bottom"><div><span>Стоимость</span><strong>Не рассчитана</strong></div><div><span>Срок</span><strong>Не задан</strong></div></div>
                      </div>
                    </div>}
                    {activeTab !== 'План работ' && <div className="tab-placeholder"><div className="placeholder-icon"><Package size={25} /></div><h3>{activeTab}</h3><p>Этот раздел пока не заполнен. Расчёт материалов и сметы доступен на итоговом экране мастера.</p><button className="primary-button" onClick={() => onOpenWizard(activeTab === 'Материалы' ? 'params' : 'task')} type="button">Открыть мастер <ArrowRight size={15} /></button></div>}
                  </section>
    
                  <aside className="right-column">
                    <div className="image-card"><img src={roomImage} alt="Демонстрационный интерьер ванной комнаты" /><div className="image-card-overlay"><span>Ваш проект</span><strong>{projectTitle}</strong><div><span>{roomSummary}</span><span>•</span><span>{selectedStyle}</span></div></div></div>
                    <div className="next-step-card"><div className="next-icon"><Clock3 size={17} /></div><div><span>Следующий шаг</span><strong>Уточнить параметры</strong><p>Добавьте размеры помещения для будущего расчёта</p></div><button onClick={() => onOpenWizard('params')} aria-label="Добавить замеры" type="button"><ArrowRight size={17} /></button></div>
                    <div className="materials-card"><div className="section-heading compact"><h3>Материалы</h3><button className="text-link" onClick={() => onOpenWizard('task')} type="button">Подобрать <ArrowRight size={14} /></button></div><div className="materials-empty"><Package size={22} /><span>{projectPlan ? "Подборка и расчёт уже сформированы. Откройте результат мастера, чтобы посмотреть позиции." : "Заполните параметры проекта, чтобы увидеть подходящие товары из каталога OMA."}</span></div></div>
                  </aside>
                </div>
                <div className="tip-banner"><div className="tip-icon"><Sparkles size={18} /></div><div><strong>Сделайте проект ещё удобнее</strong><span>Добавьте замеры помещения, чтобы подготовить основу для расчёта материалов.</span></div><button className="outline-button" onClick={() => onOpenWizard('params')} type="button">Добавить замеры <Plus size={15} /></button></div>
              </div>
  );
}
