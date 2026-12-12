"use client";

import { Button } from "@base-ui/react/button";
import { Tabs } from "@base-ui/react/tabs";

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
    <Tabs.Root
      value={state.activeItem.id}
      onValueChange={state.select}
      orientation={state.orientation}
    >
      <FeatureLayout
        state={state}
        playbackButton={<Button {...state.playbackProps} />}
        list={
          <Tabs.List
            aria-label="Product capabilities"
            className={featureListClass}
            activateOnFocus
          >
            {state.items.map((item, index) => (
              <Tabs.Tab
                key={item.id}
                value={item.id}
                className={featureTabClass}
              >
                <FeatureChoice item={item} index={index} state={state} />
              </Tabs.Tab>
            ))}
          </Tabs.List>
        }
        panels={state.items.map((item) => (
          <Tabs.Panel
            key={item.id}
            value={item.id}
            className={featurePanelClass}
          >
            <FeatureArtwork item={item} reducedMotion={state.reducedMotion} />
          </Tabs.Panel>
        ))}
      />
    </Tabs.Root>
  );
}
