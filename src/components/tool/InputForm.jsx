'use client';

import { useState } from 'react';
import { Button, ModelToggle } from '../ui/Button';

const PRIORITY_MODELS = ['RICE', 'MoSCoW', 'Weighted Score'];

// Feature idea + config fields + model selector. PROJECT.md §2, §10 (state 2).
// Submit hands the confirmed config up to the parent screen, which owns
// the input -> chat -> conflict -> generating -> output state machine
// (that machine itself lands in the next build stage).
export function InputForm({ onSubmit }) {
  const [featureInput, setFeatureInput] = useState('');
  const [teamSize, setTeamSize] = useState(2);
  const [sprintDuration, setSprintDuration] = useState(2);
  const [sprintCapacity, setSprintCapacity] = useState(40);
  const [priorityModel, setPriorityModel] = useState('RICE');

  const canSubmit = featureInput.trim().length > 0;

  function handleSubmit(e) {
    e.preventDefault();
    if (!canSubmit) return;
    onSubmit({
      featureInput: featureInput.trim(),
      teamSize: Number(teamSize),
      sprintDuration: Number(sprintDuration),
      sprintCapacity: Number(sprintCapacity),
      priorityModel,
    });
  }

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-6">
      <div>
        <label className="font-body text-xs font-medium text-tx-secondary block mb-1.5">
          Feature idea
        </label>
        <textarea
          value={featureInput}
          onChange={(e) => setFeatureInput(e.target.value)}
          placeholder="Describe the feature in plain language — what it does and why it matters."
          rows={5}
          className="font-body text-sm text-tx-primary w-full p-[13px] border-[1.5px] border-bd rounded-md bg-sf-surface outline-none focus:border-tx-primary leading-normal"
          required
        />
      </div>

      <div className="grid grid-cols-3 gap-4">
        <div>
          <label className="font-body text-xs font-medium text-tx-secondary block mb-1.5">
            Team size
          </label>
          <input
            type="number"
            min={1}
            value={teamSize}
            onChange={(e) => setTeamSize(e.target.value)}
            className="font-body text-sm w-full p-[10px] border-[1.5px] border-bd rounded-md bg-sf-surface outline-none focus:border-tx-primary"
          />
          <p className="font-mono text-[10px] text-tx-tertiary mt-1">people</p>
        </div>

        <div>
          <label className="font-body text-xs font-medium text-tx-secondary block mb-1.5">
            Sprint duration
          </label>
          <input
            type="number"
            min={1}
            value={sprintDuration}
            onChange={(e) => setSprintDuration(e.target.value)}
            className="font-body text-sm w-full p-[10px] border-[1.5px] border-bd rounded-md bg-sf-surface outline-none focus:border-tx-primary"
          />
          <p className="font-mono text-[10px] text-tx-tertiary mt-1">weeks</p>
        </div>

        <div>
          <label className="font-body text-xs font-medium text-tx-secondary block mb-1.5">
            Sprint capacity
          </label>
          <input
            type="number"
            min={1}
            value={sprintCapacity}
            onChange={(e) => setSprintCapacity(e.target.value)}
            className="font-body text-sm w-full p-[10px] border-[1.5px] border-bd rounded-md bg-sf-surface outline-none focus:border-tx-primary"
          />
          <p className="font-mono text-[10px] text-tx-tertiary mt-1">story points</p>
        </div>
      </div>

      <div>
        <label className="font-body text-xs font-medium text-tx-secondary block mb-1.5">
          Prioritisation model
        </label>
        <div className="flex gap-2">
          {PRIORITY_MODELS.map((model) => (
            <ModelToggle
              key={model}
              type="button"
              active={priorityModel === model}
              onClick={() => setPriorityModel(model)}
            >
              {model}
            </ModelToggle>
          ))}
        </div>
      </div>

      <Button type="submit" variant="primary" disabled={!canSubmit} className="self-start !px-6 !py-3 disabled:opacity-40 disabled:cursor-not-allowed">
        Start Planning →
      </Button>
    </form>
  );
}
