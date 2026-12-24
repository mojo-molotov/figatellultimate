# Recover an infected repository

For a repository where malware was pushed, on any branch. A cleaning that skips a step does not hold: the PolinRider campaign came back into repositories already cleaned, and two of them held it in a commit named "remove malware".

An agent reads, searches and prepares. **The person alone** closes sessions, replaces tokens, changes settings, writes to GitHub's support and pushes a rebuilt history. Nothing here is run on a machine that may be infected, nor by opening an infected branch in an editor.

These commands are typed on a bad day, and some cannot be undone. Give each script with the notice of [short-commands](../../short-commands/SKILL.md): how to read it first, and the offer to go through it together.

## 1. Close the doors, from a clean machine

In this order, or what follows is undone while it is being done:

1. Take the suspect machine off the network. Do not clean it yet.
2. Close every session of the account, then change its password. Revoke its tokens, SSH keys and authorized applications, then replace them. A token of npm or Vercel within reach goes too.
3. In the repository, look for what would let someone back in: collaborators, deploy keys, webhooks, Actions secrets and runners, applications installed.

   ```sh
   gh api repos/<owner>/<repo>/keys; gh api repos/<owner>/<repo>/hooks; gh api repos/<owner>/<repo>/collaborators
   ```

4. Stop the workflows, publishing first, and ask everyone to stop pushing.

Do the same for every other repository that the stolen access could reach.

## 2. Keep the evidence

GitHub's own log of pushes says who pushed what and when. A commit's author, date and message can all be forged.

```sh
gh api --paginate 'repos/<owner>/<repo>/activity?time_period=quarter' > activity.json
gh api --paginate 'repos/<owner>/<repo>/activity?activity_type=force_push' --jq '.[] | [.timestamp, .ref, .actor.login, .before, .after] | @tsv'
```

`before` is the healthy commit that a force-push replaced: note it, since GitHub may still give it when no branch does. Set aside a copy of the repository that nobody will clean, and open no file of it: `git clone --mirror <address>`.

## 3. Find it everywhere

```sh
pnpm recover:history   # every version of every file, on every branch, tag and pull request
```

It prints each bad version, the commits that bring it, who holds it **in its files** (to repair) and who holds it **in its past** (cleaned since, or merged and then removed). GitHub's search reads the default branch alone, so it says nothing of the others. A loader written otherwise is not found: read what each suspect push of step 2 changed, and add its mark to `tooling/agent-code.ts` with a test.

The branches of our published reports (`reports/*`) hold honest ones: the script of Allure's pages, which has characters nobody sees, and the `.wasm` of the flame graphs' viewer. Compare each with the package it comes from rather than pass over it.

Then what was built from it: workflow runs since the first bad push, their caches and artifacts, releases, packages, deployments. A cache made by an infected run puts the malware back into a clean branch.

## 4. Choose the repair

| What happened | Repair |
| --- | --- |
| A force-push replaced healthy commits | Put the branch back on `before`, then bring back the honest work done since |
| It sits on branches nobody needs | Delete them, once their work is known to be elsewhere |
| It is in the files of living branches | A commit on **each** of them that restores the last healthy version, never on the default branch alone |
| It must not be there to come back: old commits checked out, reverted or merged again | Rebuild the history (step 5), after the repair above |

A repair by commit is quick, breaks nobody's clone, and leaves the malware in the past, where a checkout or a bisection runs it again. A rebuild takes it out, and has a price: every later commit changes its SHA, loses its signature, and every clone must be made again. GitHub [advises against it](https://docs.github.com/en/authentication/keeping-your-account-and-data-secure/removing-sensitive-data-from-a-repository) for a secret, which one can revoke; malware cannot be revoked.

## 5. Rebuild the history

Merge or close the open pull requests first. Then write `plan.json`: for each bad object that step 3 printed, the healthy version of the same file, or `"remove"` for a file that never belonged there. **Read each pair**: honest work done in the bad commit must be in its replacement (`git hash-object -w <file>` in the copy gives a version written by hand its name).

```json
{ "<bad object>": "<healthy object>", "<planted file's object>": "remove" }
```

```sh
pnpm recover:history <the copy> plan.json   # makes every commit again in the copy, then reads it again
```

It pushes nothing. Before going on, check in the copy:

- the reading ends with 0 bad versions, and `git fsck` is silent;
- the command names the files that differ on each branch, and they are the bad ones alone;
- their content is the healthy one, compared from the copy set aside in step 2, since the former commits are no longer in this one:

  ```sh
  git -C <copy set aside> fetch <the copy> 'refs/heads/*:refs/rebuilt/*'
  git -C <copy set aside> diff <branch> refs/rebuilt/<branch>
  ```

- the last commit before the infection kept its SHA.

The person then lifts the protection against force-pushes, pushes the branches and tags, and puts the protection back at once:

```sh
git push --force <address> 'refs/heads/*:refs/heads/*' 'refs/tags/*:refs/tags/*'
```

A branch that someone pushed meanwhile would be lost: read the activity log again just before.

**What this does not clean**: GitHub keeps the commits of pull requests, which only its support can remove, and says it decides case by case. Forks and clones keep theirs.

## 6. Reopen

1. Delete every Actions cache (`gh cache delete --all`) and the artifacts of the infected runs. Withdraw what was published from them, and say so.
2. **Everyone deletes their clone and makes a new one.** One `git pull` then `git push` from an old clone brings everything back.
3. Clean the infected machine by installing its system again, not by removing the file that was found.
4. Run `pnpm recover:history` again, then let the workflows start. **No branch and no tag** may hold a bad version. What only `refs/pull/` holds is what GitHub kept (step 5): it stays there, and the command ends in error, until its support has removed it.
5. Tell users what was reachable, from when to when, through an advisory ([SECURITY.md](../../../../SECURITY.md)).
6. Run it again the next day and the next week, with a look at the force-pushes: a door left open shows there first.
