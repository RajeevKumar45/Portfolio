import type { ComponentType } from 'react';
import type { DemoId } from '../../types/project';
import { BeaconDemo } from './BeaconDemo';
import { CodeDemo } from './CodeDemo';
import { ContractDemo } from './ContractDemo';
import { GuardDemo } from './GuardDemo';
import { QtcDemo } from './QtcDemo';
import { TypingDemo } from './TypingDemo';

const demos: Record<DemoId, ComponentType> = {
  guard: GuardDemo,
  code: CodeDemo,
  qtc: QtcDemo,
  beacon: BeaconDemo,
  contract: ContractDemo,
  typing: TypingDemo,
};

/** A project's demo, with the anchor that the shortcuts under the introduction use. */
export function ProjectDemo({ id, projectId }: { id: DemoId; projectId: string }) {
  const Demo = demos[id];
  return (
    <div id={`demo-${projectId}`} className="min-w-0">
      <Demo />
    </div>
  );
}
