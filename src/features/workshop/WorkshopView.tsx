"use client";
import { useMemo, useState } from "react";
import { FeatureHeader } from "../../shared/ui/FeatureHeader";
import { Panel } from "../../shared/ui/Panel";
import {
  filterWorkshopRecipes,
  type WorkshopPresentation,
  type WorkshopRecipeFilter,
} from "./workshop-presentation";
import styles from "./WorkshopView.module.css";

const FILTER_OPTIONS: readonly { id: WorkshopRecipeFilter; label: string }[] = [
  { id: "all", label: "ALL" },
  { id: "sappers-table", label: "SAPPER'S TABLE" },
  { id: "other-tables", label: "OTHER TABLES" },
  { id: "field-crafted", label: "FIELD-CRAFTED" },
];

export interface WorkshopViewProps {
  presentation: WorkshopPresentation;
  onNavigateToSequence: (sequence: number) => void;
}

export function WorkshopView({ presentation, onNavigateToSequence }: WorkshopViewProps) {
  const [filter, setFilter] = useState<WorkshopRecipeFilter>("all");

  const visibleRecipes = useMemo(
    () => filterWorkshopRecipes(presentation.recipes, filter),
    [presentation.recipes, filter],
  );

  return (
    <section
      className={styles.wrapper}
      aria-label="Demolitions Workshop"
      data-testid="workshop-view"
    >
      <FeatureHeader eyebrow={presentation.eyebrow} title={presentation.title} />

      <Panel title="ACTIVE STUDIO WORKSTATIONS">
        {presentation.stations.length > 0 ? (
          <ul className={styles.stationGrid} role="list">
            {presentation.stations.map((station) => (
              <li key={station.id} className={styles.stationCard}>
                <div className={styles.cardHeader}>
                  <h2 className={styles.cardTitle}>{station.name}</h2>
                  <span className={styles.levelBadge}>{station.levelLabel}</span>
                </div>
                <p className={styles.description}>{station.statusNote}</p>
                {station.capabilities && station.capabilities.length > 0 && (
                  <ul className={styles.capabilityList} role="list" aria-label={`${station.name} capabilities`}>
                    {station.capabilities.map((cap) => (
                      <li key={cap} className={styles.capabilityChip}>
                        {cap}
                      </li>
                    ))}
                  </ul>
                )}
                <div className={styles.metaRow}>
                  <span className={styles.floorTag}>{station.floorLabel}</span>
                  <button
                    type="button"
                    className={styles.seqButton}
                    onClick={() => onNavigateToSequence(station.sequence)}
                    aria-label={`Jump to ${station.name} milestone at sequence ${station.sequence}`}
                  >
                    SEQ #{station.sequence}
                  </button>
                </div>
              </li>
            ))}
          </ul>
        ) : (
          <p className={styles.emptyNotice}>
            No placed crafting workstations recorded at this sequence.
          </p>
        )}
      </Panel>

      {presentation.skills.length > 0 && (
        <Panel title="DEMOLITIONS & TRAP SKILLS">
          <ul className={styles.stationGrid} role="list">
            {presentation.skills.map((skill) => (
              <li key={skill.skillId} className={styles.skillCard}>
                <div className={styles.cardHeader}>
                  <h2 className={styles.cardTitle}>{skill.name}</h2>
                  <span className={styles.levelBadge}>{skill.rankLabel}</span>
                </div>
                <p className={styles.description}>{skill.description}</p>
                <div className={styles.metaRow}>
                  <span className={styles.floorTag}>{skill.roleTag} SKILL</span>
                </div>
              </li>
            ))}
          </ul>
        </Panel>
      )}

      {presentation.tools.length > 0 && (
        <Panel title="WORKBENCH TOOLS IN INVENTORY">
          <ul className={styles.stationGrid} role="list">
            {presentation.tools.map((tool) => (
              <li key={tool.instanceId} className={styles.toolCard}>
                <div className={styles.cardHeader}>
                  <h2 className={styles.cardTitle}>{tool.name}</h2>
                </div>
                <p className={styles.description}>{tool.description}</p>
                <div className={styles.metaRow}>
                  <span className={styles.floorTag}>HELD TOOL</span>
                  <button
                    type="button"
                    className={styles.seqButton}
                    onClick={() => onNavigateToSequence(tool.acquiredAtSequence)}
                    aria-label={`Jump to ${tool.name} acquisition at sequence ${tool.acquiredAtSequence}`}
                  >
                    SEQ #{tool.acquiredAtSequence}
                  </button>
                </div>
              </li>
            ))}
          </ul>
        </Panel>
      )}

      <Panel title="CRAFTED ORDNANCE & RECIPE LOG">
        <div className={styles.filterRow} role="group" aria-label="Filter crafted recipes by workstation">
          {FILTER_OPTIONS.map((opt) => (
            <button
              key={opt.id}
              type="button"
              className={styles.filterChip}
              aria-pressed={filter === opt.id}
              onClick={() => setFilter(opt.id)}
            >
              {opt.label} ({presentation.counts[opt.id]})
            </button>
          ))}
        </div>

        {visibleRecipes.length > 0 ? (
          <ul className={styles.recipeList} role="list">
            {visibleRecipes.map((recipe) => (
              <li key={`${recipe.eventId}-${recipe.sequence}`} className={styles.recipeCard}>
                <div className={styles.cardHeader}>
                  <h2 className={styles.cardTitle}>
                    {recipe.itemName} {recipe.quantityLabel}
                  </h2>
                  <span className={styles.floorTag}>{recipe.floorLabel}</span>
                </div>
                <p className={styles.description}>{recipe.summary}</p>
                <dl className={styles.recipeDetails}>
                  <div>
                    <dt>Workstation</dt>
                    <dd>{recipe.workstation}</dd>
                  </div>
                  {recipe.recipeSource && (
                    <div>
                      <dt>Recipe Source</dt>
                      <dd>{recipe.recipeSource}</dd>
                    </div>
                  )}
                  <div>
                    <dt>Inputs</dt>
                    <dd>
                      {recipe.inputs && recipe.inputs.length > 0
                        ? recipe.inputs.join(", ")
                        : "Inputs unstated in canon"}
                    </dd>
                  </div>
                </dl>
                <div className={styles.metaRow}>
                  <span className={styles.floorTag}>CRAFTED EVENT</span>
                  <button
                    type="button"
                    className={styles.seqButton}
                    onClick={() => onNavigateToSequence(recipe.sequence)}
                    aria-label={`Jump to ${recipe.itemName} crafting event at sequence ${recipe.sequence}`}
                  >
                    SEQ #{recipe.sequence}
                  </button>
                </div>
              </li>
            ))}
          </ul>
        ) : (
          <p className={styles.emptyNotice}>
            No crafted items match the selected workstation filter at this sequence.
          </p>
        )}
      </Panel>
    </section>
  );
}
