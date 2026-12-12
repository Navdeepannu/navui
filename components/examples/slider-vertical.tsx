"use client";

import {
  Slider,
  SliderControl,
  SliderIndicator,
  SliderThumb,
  SliderTrack,
  SliderValue,
} from "@/registry/components/slider";

export default function VerticalLevels() {
  return (
    <div className="flex items-start gap-8">
      {[
        { id: "voice", label: "Voice", value: 70 },
        { id: "effects", label: "Effects", value: 35 },
      ].map((channel) => (
        <Slider
          key={channel.id}
          orientation="vertical"
          defaultValue={channel.value}
          aria-label={`${channel.label} level`}
        >
          <div className="flex flex-col items-center gap-2">
            <span className="text-[13px] leading-5 font-medium">
              {channel.label}
            </span>
            <div className="h-44">
              <SliderControl>
                <SliderTrack>
                  <SliderIndicator />
                  <SliderThumb aria-label={`${channel.label} level`} />
                </SliderTrack>
              </SliderControl>
            </div>
            <SliderValue />
          </div>
        </Slider>
      ))}
    </div>
  );
}
