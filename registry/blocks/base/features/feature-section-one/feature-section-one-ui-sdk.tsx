"use client";

import { Button } from "@ui-sdk/react/button";
import { Tabs, TabsList, TabsPanel, TabsTab } from "@ui-sdk/react/tabs";

import {
  FeatureArtwork,
  FeatureChoice,
  FeatureLayout,
  featureListClass,
  featurePanelClass,
  featureTabClass,
  useFeatureSection,
  type ExpandableFeaturesProps,
} from "./feature-section-one-shared";

export {
  expandableFeatures,
  IllustrationOne,
  IllustrationTwo,
  IllustrationThree,
} from "./feature-section-one-shared";
export type {
  ExpandableFeature,
  ExpandableFeaturesProps,
  FeatureIllustrationProps,
  IllustrationName,
} from "./feature-section-one-shared";

export default function FeatureSectionTwo(props: ExpandableFeaturesProps) {
  const state = useFeatureSection(props);
  if (!state.activeItem) return null;
  return (
    <Tabs
      value={state.activeItem.id}
      onValueChange={state.select}
      orientation={state.orientation}
    >
      <FeatureLayout
        state={state}
        playbackButton={<Button {...state.playbackProps} />}
        list={
          <TabsList
            aria-label="Product capabilities"
            className={featureListClass}
          >
            {state.items.map((item, index) => (
              <TabsTab
                key={item.id}
                value={item.id}
                className={featureTabClass}
              >
                <FeatureChoice item={item} index={index} state={state} />
              </TabsTab>
            ))}
          </TabsList>
        }
        panels={state.items.map((item) => (
          <TabsPanel
            key={item.id}
            value={item.id}
            className={featurePanelClass}
          >
            <FeatureArtwork item={item} reducedMotion={state.reducedMotion} />
          </TabsPanel>
        ))}
      />
    </Tabs>
  );
}
