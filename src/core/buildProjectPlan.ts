import catalogJson from "../data/omaCatalog.json";
import type {
  CatalogProduct,
  ProjectCalculationInput,
  ProjectPlan,
  ProjectStep,
  Surface,
} from "../types/project";
import { calculateEstimate } from "./calculateEstimate";
import { calculateMaterials } from "./calculateMaterials";

const omaCatalog = catalogJson as CatalogProduct[];
const DEFAULT_WASTE_PERCENT = 10;

function round2(value: number): number {
  return Math.round((value + Number.EPSILON) * 100) / 100;
}

function dimensionsAreValid(input: ProjectCalculationInput): boolean {
  const { lengthM, widthM, heightM } = input.room;
  return (
    Number.isFinite(lengthM) && lengthM >= 1 && lengthM <= 20 &&
    Number.isFinite(widthM) && widthM >= 1 && widthM <= 20 &&
    Number.isFinite(heightM) && heightM >= 2 && heightM <= 5
  );
}

function createSteps(input: ProjectCalculationInput): ProjectStep[] {
  const steps: ProjectStep[] = [
    {
      id: "protect",
      title: "Подготовить помещение",
      description: "Освободить рабочую зону и закрыть поверхности, которые не будут ремонтироваться.",
    },
  ];

  if (input.room.wallCondition === "needs-prep" || input.room.wallCondition === "severe") {
    steps.push({
      id: "prepare-surfaces",
      title: "Подготовить поверхности",
      description: "Проверить основание и подобрать грунтовку или шпаклёвку с учётом состояния стен.",
    });
  }

  switch (input.task) {
    case "paint-room":
      steps.push(
        {
          id: "prime",
          title: "Подготовить стены к окраске",
          description: "При необходимости нанести совместимую грунтовку согласно инструкции производителя.",
        },
        {
          id: "paint",
          title: "Покрасить стены",
          description: `Нанести ${input.coats ?? 1} слой(я) выбранной краски, соблюдая время высыхания.`,
        },
      );
      break;
    case "bathroom":
      steps.push(
        {
          id: "inspect-moisture",
          title: "Проверить влажные зоны",
          description: "Уточнить тип основания, требования к гидроизоляции и совместимость отделочных материалов.",
        },
        {
          id: "finish",
          title: "Выполнить отделку",
          description: "Подбирать плиточные и гидроизоляционные материалы по условиям помещения.",
        },
      );
      break;
    case "kitchen":
      steps.push({
        id: "finish-kitchen",
        title: "Выполнить отделку кухни",
        description: "Подобрать покрытия с учётом влажной уборки, основания и зоны использования.",
      });
      break;
    case "apartment":
    case "house":
      steps.push({
        id: "plan-zones",
        title: "Разделить работы на зоны",
        description: "Рассчитывать материалы отдельно для каждой комнаты и типа поверхности.",
      });
      break;
    default:
      steps.push({
        id: "clarify",
        title: "Уточнить задачу",
        description: input.taskNote.trim() || "Уточнить виды работ, поверхности и необходимые материалы.",
      });
  }

  if (input.room.needsSpecialist) {
    steps.push({
      id: "specialist",
      title: "Привлечь специалиста",
      description: "Передать специалисту сложные работы и проверить требования к основанию.",
    });
  }

  return steps;
}

function surfaceArea(input: ProjectCalculationInput, surface: Surface): number {
  const { lengthM, widthM, heightM } = input.room;

  switch (surface) {
    case "floor":
    case "ceiling":
      return lengthM * widthM;
    case "walls":
      return 2 * (lengthM + widthM) * heightM;
    default:
      return 0;
  }
}

export function buildProjectPlan(
  input: ProjectCalculationInput,
  catalog: CatalogProduct[] = omaCatalog,
): ProjectPlan {
  const warnings: string[] = [];
  const validDimensions = dimensionsAreValid(input);
  const requestedWaste = input.room.wastePercent ?? DEFAULT_WASTE_PERCENT;
  const validWaste = Number.isFinite(requestedWaste) && requestedWaste >= 0 && requestedWaste <= 100;
  const requestedCoats = input.coats ?? 1;
  const coats = Number.isFinite(requestedCoats) && requestedCoats >= 1
    ? Math.floor(requestedCoats)
    : 1;

  if (!validDimensions) {
    warnings.push("Проверьте размеры: длина и ширина должны быть от 1 до 20 м, высота — от 2 до 5 м.");
  }
  if (!validWaste) {
    warnings.push(`Процент запаса должен быть от 0 до 100. Для расчёта использовано значение ${DEFAULT_WASTE_PERCENT}%.`);
  }
  if (!input.task) {
    warnings.push("Тип задачи не выбран.");
  }
  if (requestedCoats !== coats) {
    warnings.push("Количество слоёв должно быть целым числом не меньше одного. Для расчёта использовано значение 1.");
  }

  const safeInput: ProjectCalculationInput = {
    ...input,
    room: {
      ...input.room,
      wastePercent: validWaste ? requestedWaste : DEFAULT_WASTE_PERCENT,
    },
    coats,
  };

  const canCalculate = validDimensions && safeInput.task !== null;
  const floorAreaM2 = canCalculate ? round2(surfaceArea(safeInput, "floor")) : 0;
  const wallAreaM2 = canCalculate ? round2(surfaceArea(safeInput, "walls")) : 0;
  const ceilingAreaM2 = canCalculate ? round2(surfaceArea(safeInput, "ceiling")) : 0;
  const materials = canCalculate ? calculateMaterials(safeInput, catalog) : [];
  const estimate = calculateEstimate(materials);

  warnings.push(...estimate.warnings);

  if (safeInput.task === "paint-room" && canCalculate && materials.every((item) => item.calculationStatus !== "calculated")) {
    warnings.push("В каталоге не нашлось краски с данными, достаточными для расчёта количества.");
  }

  if (safeInput.task && safeInput.task !== "paint-room") {
    warnings.push("Для этого типа ремонта каталог пока не содержит достаточных данных для полного расчёта количества всех материалов.");
  }

  return {
    input: safeInput,
    room: safeInput.room,
    floorAreaM2,
    wallAreaM2,
    ceilingAreaM2,
    materials,
    estimate,
    steps: createSteps(safeInput),
    warnings: [...new Set(warnings)],
  };
}

export default buildProjectPlan;
