import { router, Stack, useLocalSearchParams, useNavigation } from "expo-router";
import * as React from "react";
import { ScrollView, View } from "react-native";

import { IconTile, SectionHeader } from "~/vaho/data-display";
import { EmptyState, Skeleton } from "~/vaho/feedback";
import { ListItem, ListSection } from "~/vaho/lists";
import { screenHeaderOptions } from "~/vaho/navigation";
import { KeyboardFooter, ScreenScroll } from "~/vaho/overlays";
import { Button } from "~/vaho/primitives";
import { SearchField, useAnnounceCount } from "~/vaho/search";
import { useVahoTheme } from "~/vaho/theme";
import { Heading, Text } from "~/vaho/typography";
import { goBack } from "~/vaho/navigation/goBack";

import { TemplateStage, TemplateTile } from "./TemplateTile";
import { featuredTemplate, findTemplate, matchesTemplateQuery, useTemplateEntry, type TemplateDefinition, type TemplateGroup } from "./templateStore";

const DEFAULT_TITLE = "Empieza con una plantilla";
const STAGE_HEIGHT = 160;

export function TemplateCatalogLayout() {
  const { theme } = useVahoTheme();
  return (
    <Stack screenOptions={screenHeaderOptions(theme, { large: false })}>
      <Stack.Screen name="index" options={{ title: DEFAULT_TITLE }} />
      <Stack.Screen name="ficha" options={{ title: "" }} />
    </Stack>
  );
}

function Closed() {
  return <EmptyState icon="templates" title="Este catálogo ya no está abierto" action={<Button onPress={goBack}>Cerrar</Button>} />;
}

function Shelf({ group, onOpen }: { group: TemplateGroup; onOpen: (template: TemplateDefinition) => void }) {
  return (
    <View>
      <SectionHeader title={group.label} description={group.description} className="px-page" />
      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerClassName="gap-3 px-page">
        {group.templates.map((template) => (
          <TemplateTile key={template.id} template={template} onPress={() => onOpen(template)} />
        ))}
      </ScrollView>
    </View>
  );
}

/** La galería: la recomendada a lo ancho y un estante por categoría. Buscando, una sola columna. */
export function TemplateCatalogScreen() {
  const { theme } = useVahoTheme();
  const { id, template: initial } = useLocalSearchParams<{ id: string; template?: string }>();
  const entry = useTemplateEntry(id);
  const [query, setQuery] = React.useState("");
  const openTemplate = React.useCallback((templateId: string) => router.push({ pathname: "/plantillas/[id]/ficha", params: { id, template: templateId } }), [id]);
  React.useEffect(() => {
    if (initial) openTemplate(initial);
  }, [initial, openTemplate]);
  const groups = entry?.groups ?? [];
  const term = query.trim();
  const found = term ? groups.flatMap((group) => group.templates).filter((template) => matchesTemplateQuery(template, term)) : [];
  useAnnounceCount(term, found.length, "plantilla", "plantillas");
  if (!entry) return <Closed />;
  const { title = DEFAULT_TITLE, description, loading } = entry;
  const featured = featuredTemplate(groups);
  const open = (template: TemplateDefinition) => openTemplate(template.id);
  return (
    <View className="flex-1 bg-background">
      <Stack.Screen
        options={{
          title,
          headerLeft: () => (
            <Button variant="ghost" size="sm" onPress={goBack}>
              Cerrar
            </Button>
          ),
        }}
      />
      <ScreenScroll keyboardDismissMode="on-drag" contentContainerStyle={{ gap: theme.space.section, paddingHorizontal: 0, paddingTop: 12 }}>
        <View className="gap-3 px-page">
          <SearchField value={query} onChangeText={setQuery} placeholder="Buscar una plantilla" />
          {description && !term ? <Text variant="muted">{description}</Text> : null}
        </View>
        {loading ? (
          <View accessible accessibilityLabel="Cargando plantillas" accessibilityState={{ busy: true }} className="gap-4 px-page">
            <Skeleton height={180} />
            <Skeleton height={72} />
            <Skeleton height={72} />
          </View>
        ) : term ? (
          <View className="gap-2 px-page">
            {found.length === 0 ? <EmptyState icon="search" title="Ninguna plantilla coincide" description={`Nada con «${term}».`} /> : found.map((template) => <TemplateTile key={template.id} template={template} variant="row" onPress={() => open(template)} />)}
          </View>
        ) : (
          <>
            {featured ? (
              <View className="px-page">
                <SectionHeader title="Recomendada" description={featured.pitch} />
                <TemplateTile template={featured} variant="card" onPress={() => open(featured)} />
              </View>
            ) : null}
            {groups.map((group) => (
              <Shelf key={group.id} group={group} onOpen={open} />
            ))}
          </>
        )}
      </ScreenScroll>
    </View>
  );
}

/** La ficha de una plantilla: lo que trae y un solo botón. */
export function TemplateDetailScreen() {
  const { id, template: templateId } = useLocalSearchParams<{ id: string; template: string }>();
  const navigation = useNavigation();
  const entry = useTemplateEntry(id);
  const template = findTemplate(entry?.groups ?? [], templateId);
  if (!entry || !template) return <Closed />;
  const use = () => {
    // Se cierra el modal entero: lo que abra la plantilla va sobre la pantalla, no dentro del catálogo.
    navigation.getParent()?.goBack();
    entry.onUseTemplate(template);
  };
  return (
    <View className="flex-1 bg-background">
      <Stack.Screen options={{ title: template.label }} />
      <ScrollView contentContainerClassName="gap-6 pb-8">
        <TemplateStage template={template} height={STAGE_HEIGHT} />
        <View className="gap-2 px-page">
          <Heading level={2}>{template.name}</Heading>
          <Text tone="secondary">{template.description}</Text>
          <Text size="sm" tone="muted">
            {template.meta}
          </Text>
        </View>
        <View className="px-page">
          <ListSection title="Lo que trae">
            {template.items.map((item) => (
              <ListItem key={item.label} leading={<IconTile icon={template.icon} tone={template.tone} size="sm" />} title={item.label} description={item.hint} />
            ))}
          </ListSection>
        </View>
      </ScrollView>
      <KeyboardFooter>
        <Button size="lg" fullWidth onPress={use}>
          Usar esta plantilla
        </Button>
      </KeyboardFooter>
    </View>
  );
}
