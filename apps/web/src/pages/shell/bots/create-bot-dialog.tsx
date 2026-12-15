import { Trans, useLingui } from "@lingui/react/macro";
import type { BotAvatarSet, HSphereId, Space } from "@rakazo/contracts";
import { BOT_NAME_MAX_LENGTH, H_SPHERE_IDS, hSphereId, hSphereValue } from "@rakazo/contracts";
import type { ExistingBotLook } from "@rakazo/core";
import {
  chooseSpaceId,
  existingBotsForSpace,
  newBotLook,
  newBotLookInput,
  newBotPreviewIdentity,
  reseedBotLook,
} from "@rakazo/core";
import {
  BotAvatar,
  Button,
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  Field,
  FieldLabel,
  Input,
  OptionSelect,
} from "@rakazo/ui-web";
import { useEffect, useId, useRef, useState } from "react";
import { useSave } from "../../../lib/query/query";
import type { RpcClient } from "../../../lib/query/rpc";
import { errorText } from "../../../lib/query/user-error";
import { useMemberLimits } from "../../../lib/spaces/space-policy";

const SPHERE_LABEL: Record<HSphereId, string> = {
  a1: "Avatar 1",
  a2: "Avatar 2",
  a3: "Avatar 3",
  a4: "Avatar 4",
  a5: "Avatar 5",
  a6: "Avatar 6",
  a7: "Avatar 7",
  a8: "Avatar 8",
  "c-credito": "Avatar Crédito",
  "c-invest": "Avatar Invest",
  "c-seguros": "Avatar Seguros",
  "c-educa": "Avatar Educa",
};

export interface CreateBotDialogInput {
  name: string;
  color: string;
  /** Reserve the logo preview's persistent seed through creation and retries. */
  id?: string;
  /** The organic family the preview drew; omitted when a studio shape is picked. */
  avatarFamily?: number;
  /** The chosen space, when it is not the current one. */
  spaceId?: string;
}

/** Mounted only while open; the parent unmounts it from `onCancel` or after `onCreate`. */
export function CreateBotDialog({
  avatarSet,
  bots = [],
  spaces,
  currentSpaceId,
  onCancel,
  onCreate,
  onTalk,
}: {
  /** The account's set: the server gives it to the new bot, so the preview draws it too. */
  avatarSet: BotAvatarSet;
  bots?: readonly ExistingBotLook[];
  spaces: readonly Space[];
  currentSpaceId: string | null;
  onCancel: () => void;
  onCreate: (input: CreateBotDialogInput, client: RpcClient) => Promise<void>;
  /** Leaves the form and continues in the conversation with H. */
  onTalk?: () => void;
}) {
  const { t } = useLingui();
  const spaceSelectId = useId();
  const nameRef = useRef<HTMLInputElement>(null);
  const [name, setName] = useState("");
  const [spaceId, setSpaceId] = useState(() => chooseSpaceId(null, spaces, currentSpaceId));
  useEffect(() => {
    if (spaces.length === 0) return;
    setSpaceId((current) => chooseSpaceId(current, spaces, currentSpaceId));
  }, [spaces, currentSpaceId]);
  const targetBots = existingBotsForSpace(
    spaceId,
    spaces,
    !spaceId || spaceId === currentSpaceId ? bots : undefined,
  );
  const [look, setLook] = useState(() => newBotLook(targetBots));
  const userPickedLook = useRef(false);
  const lookSpace = useRef(spaceId);
  const hadBots = useRef(targetBots.length > 0);
  useEffect(() => {
    if (userPickedLook.current) return;
    const spaceChanged = spaceId !== lookSpace.current;
    const botsArrived = !hadBots.current && targetBots.length > 0;
    if (!spaceChanged && !botsArrived) return;
    lookSpace.current = spaceId;
    hadBots.current = targetBots.length > 0;
    setLook((current) => reseedBotLook(current, targetBots));
  }, [spaceId, targetBots]);
  const identity = newBotPreviewIdentity(avatarSet, look);
  const appearance = newBotLookInput(avatarSet, look);
  // Creating the bot closes this dialog, so a success keeps it held.
  const save = useSave({ save: onCreate, closesScreen: true });
  const submitting = save.pending;
  const error = save.error ? errorText(save.error, t`Could not create bot`) : null;
  const trimmed = name.trim();
  const { botsLocked } = useMemberLimits(spaceId);

  function create() {
    if (!trimmed || submitting || botsLocked) return;
    save.run({
      name: trimmed,
      ...appearance,
      ...(spaceId && spaceId !== currentSpaceId ? { spaceId } : {}),
    });
  }

  return (
    <Dialog
      open
      onOpenChange={(open) => {
        if (!open && !submitting) onCancel();
      }}
    >
      <DialogContent
        showCloseButton={false}
        aria-describedby={undefined}
        initialFocus={nameRef}
        className="max-h-[calc(100dvh-2rem)] overflow-y-auto pointer-fine:max-h-[calc(100%-5rem)] sm:max-w-md"
        data-testid="create-bot-dialog"
      >
        <form
          className="contents"
          onSubmit={(event) => {
            event.preventDefault();
            create();
          }}
        >
          <DialogHeader>
            <DialogTitle className="text-center">
              <Trans>New bot</Trans>
            </DialogTitle>
          </DialogHeader>
          <div className="flex justify-center py-2">
            <BotAvatar
              color={appearance.color}
              identity={identity}
              size={96}
              avatarSet={avatarSet}
            />
          </div>
          {spaces.length > 1 ? (
            <Field>
              <FieldLabel htmlFor={spaceSelectId}>
                <Trans>Space</Trans>
              </FieldLabel>
              <OptionSelect
                id={spaceSelectId}
                value={spaceId}
                onValueChange={setSpaceId}
                options={spaces.map((space) => ({ value: space.id, label: space.name }))}
                data-testid="create-bot-space"
              />
            </Field>
          ) : null}
          <Input
            ref={nameRef}
            aria-label={t`Name`}
            placeholder={t`Name your Bot`}
            value={name}
            maxLength={BOT_NAME_MAX_LENGTH}
            onChange={(event) => setName(event.target.value)}
            className="text-center"
          />
          {error ? (
            <p
              role="alert"
              data-testid="create-bot-error"
              className="text-body-sm text-destructive"
            >
              {error}
            </p>
          ) : null}
          <fieldset className="grid grid-cols-4 gap-1.5 border-0 p-0">
            <legend className="sr-only">{t`Avatar`}</legend>
            {H_SPHERE_IDS.map((id) => {
              const selected = hSphereId(look.color) === id;
              return (
                <button
                  key={id}
                  type="button"
                  aria-pressed={selected}
                  aria-label={SPHERE_LABEL[id]}
                  className={`grid h-16 place-items-center rounded-[18px] ${selected ? "ring-2 ring-foreground" : ""}`}
                  onClick={() => {
                    userPickedLook.current = Boolean(1);
                    setLook((current) => ({ ...current, color: hSphereValue(id) }));
                  }}
                >
                  <img src={`/h/svg/${id}.svg`} alt="" className="size-12" />
                </button>
              );
            })}
          </fieldset>
          <DialogFooter className="sm:justify-between">
            {onTalk ? (
              <Button type="button" variant="ghost" disabled={submitting} onClick={onTalk}>
                <Trans>Criar por conversa</Trans>
              </Button>
            ) : null}
            <Button type="button" variant="outline" disabled={submitting} onClick={onCancel}>
              <Trans>Cancel</Trans>
            </Button>
            <Button type="submit" disabled={!trimmed || submitting || botsLocked}>
              <Trans>Create</Trans>
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
