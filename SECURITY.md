# Security policy

Thank you for helping keep Open Kitty and the people who use it safe. This policy applies to every Open Kitty repository that has no security policy of its own.

## Reporting a vulnerability

**Report privately. Never open a public issue, discussion or pull request about a vulnerability.**

Send your report to the organisation owner, who currently handles security reports, using the private contact routes listed under [how to report](CODE_OF_CONDUCT.md#how-to-report) in the Code of Conduct. Start your message with "Security report" and the name of the repository.

GitHub's private vulnerability reporting isn't enabled for Open Kitty's repositories yet. When it is, a **Report a vulnerability** button will appear on the repository's **Security** tab, and this policy will say so.

### What to include

Include whatever helps someone understand and reproduce the problem:

- the repository, and the version, release or commit you looked at;
- what the problem is and what someone could do with it;
- the steps or a minimal example that shows it;
- any ideas you have for a fix.

Don't include working exploit code beyond what's needed to show the problem. Never send real credentials, tokens, personal data or other secrets, yours or anyone else's. If you found a secret that was published by mistake, tell us where it is without copying it.

## What to expect

Reports are read and handled by a person. We will:

- acknowledge your report and tell you whether we can reproduce it;
- keep you informed while we work on it, and agree with you when and how it will be disclosed;
- credit you in the fix or advisory if you want, or keep you anonymous if you prefer.

Open Kitty is a volunteer, non-profit initiative, not a legal entity. We don't promise response times or fixes for particular versions, and we offer no bug bounty. Which releases receive security fixes is for each project to state. Until one does, assume only its latest release does.

Please give us a reasonable chance to fix a problem before you disclose it publicly, and don't test against systems or data that aren't your own.

## Scope

In scope: the maintained repositories listed on the [ecosystem page](https://open-kitty.github.io/ecosystem/), their releases and their published sites.

Out of scope:

- archived repositories and the preserved research projects ([GapDB](https://github.com/open-kitty/gapdb) and [Model Atlas](https://github.com/open-kitty/model-atlas)), which receive no fixes. You may still tell us about a serious problem in them, so that we can warn readers;
- vulnerabilities in third-party dependencies, which belong with their maintainers. Tell us too if one affects us;
- the behaviour of AI coding agents or other tools that you run alongside ours, under their own settings. Spec Kitty's [security position](https://github.com/open-kitty/spec-kitty/blob/main/SECURITY-POSITION.md) describes where its boundaries lie.

## Not a security issue?

- Bugs that don't put anyone at risk go to the repository's issues.
- Harassment and other conduct concerns follow the Code of Conduct's [how to report](CODE_OF_CONDUCT.md#how-to-report). They aren't security reports, and a security report isn't handled as a conduct report.
- Questions go to the [community discussions](https://github.com/orgs/open-kitty/discussions); see [SUPPORT.md](SUPPORT.md).
