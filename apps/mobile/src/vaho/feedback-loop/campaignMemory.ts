import AsyncStorage from "@react-native-async-storage/async-storage";

/** Lo que el teléfono recuerda de una campaña. Si se pierde, vuelve a ofrecerse: nada se rompe. */
interface CampaignMemory {
  visits: number;
  /** Ya contestó o la cerró: no se insiste. */
  closed: boolean;
}

const EMPTY: CampaignMemory = { visits: 0, closed: false };
const keyOf = (id: string) => `vaho.campana.${id}`;

async function read(id: string): Promise<CampaignMemory> {
  try {
    const raw = await AsyncStorage.getItem(keyOf(id));
    return raw ? { ...EMPTY, ...(JSON.parse(raw) as Partial<CampaignMemory>) } : EMPTY;
  } catch {
    return EMPTY;
  }
}

const write = (id: string, memory: CampaignMemory) => AsyncStorage.setItem(keyOf(id), JSON.stringify(memory)).catch(() => undefined);

/** Suma una visita y dice cómo queda. */
export async function visitCampaign(id: string): Promise<CampaignMemory> {
  const memory = await read(id);
  const next = { ...memory, visits: memory.visits + 1 };
  await write(id, next);
  return next;
}

export async function closeCampaign(id: string): Promise<void> {
  await write(id, { ...(await read(id)), closed: true });
}
