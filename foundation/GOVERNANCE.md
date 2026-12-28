---
description: "How we govern and organise ourselves with Sociocracy 3.0: putting it into practice, where we deliberate, stewarding a shared commons, licensing, and how our governance evolves."
---

# How we govern ourselves

Open Kitty commits to practising [Sociocracy 3.0 (S3)](https://sociocracy30.org/) as the foundation for how we govern and organise our community.

We want the way we make decisions to reflect the same values as the things we build: shared purpose, individual agency, independent responsibilities and the ability to learn together.

## Our commitment to S3

We commit to following the seven principles of Sociocracy 3.0. In our context, this means:

- **Effectiveness:** Direct our limited time and effort towards what serves our shared purpose.
- **Consent:** Actively invite objections, examine the reasons behind them and address those that reveal meaningful risks or opportunities for improvement.
- **Empiricism:** Test the assumptions behind our choices and learn from what happens.
- **Continuous improvement:** Revise our arrangements as we learn, without demanding that change happen all at once.
- **Equivalence:** Give people a meaningful opportunity to influence decisions that affect them.
- **Transparency:** Keep relevant decisions, their reasoning and responsibilities accessible, except where confidentiality has a legitimate purpose.
- **Accountability:** Honour our commitments, respond to needs within our responsibilities and take ownership of our contribution.

See the [official seven principles](https://sociocracy30.org/the-details/principles/) for their full meaning.

## How we put this into practice

We will introduce and adapt the patterns described in the [S3 Practical Guide](https://sociocracy30.org/guide/) as our needs evolve. Our commitment to the principles does not require us to introduce every pattern immediately or create roles, meetings and procedures for their own sake.

- **Delegate clearly.** Establish the purpose, responsibilities, constraints and decision authority of a domain. Allow the people entrusted with it to decide and act within that remit.
- **Make decisions by consent.** For governance matters within the appropriate decision-making domain, invite relevant perspectives and seek and resolve reasoned objections before adopting an agreement. Consent is not unanimity of preference, nor does it mean everybody must participate in every operational decision.
- **Review what we establish.** Record governance agreements, who owns them and when or under what circumstances they should be reconsidered. Let experience inform their evolution.
- **Keep participation meaningful.** Invite contributions and disagreement. Do not equate time spent attending meetings, agreement with a preferred method, or enthusiasm for a particular tool with a person's value to the community.
- **Keep humans accountable.** People remain responsible for community governance and decisions. Artificial contributors may assist with research, proposals, review and appropriately delegated work; using them does not create independent governance membership or transfer human accountability.

Our [creed](CREED.md) expresses why we work together. S3 provides the principal approach to how we organise that collaboration. [Wayfinder](https://github.com/open-kitty/wayfinder) describes our evolving approach to engineering, including Objective & Collaboration-Driven Development (OCDD). These are related, but they serve different purposes.

Our [Code of Conduct](../CODE_OF_CONDUCT.md) applies in every Open Kitty space. The organisation owner adopted it as an initial code on 27 December 2026; it is open to amendment by consent. The responsibility to protect people will not be contingent on obtaining consent from a person whose behaviour is being addressed.

## Where we deliberate

Our public square is [GitHub Discussions for the Open Kitty organisation](https://github.com/orgs/open-kitty/discussions). Discussions are public: anyone can read them without signing in, and posting needs a GitHub account. See the [community page](https://open-kitty.github.io/community/) for the categories and how to take part.

We decide by discussion and proportionate assumed consent. Propose the change in the open, give the people it affects a reasonable chance to object, address reasoned objections, then record the decision where it can be found. The bigger or harder to reverse the change, the longer and wider the invitation. Silence after a fair invitation counts as consent: the invitation is how we actively seek objections, so once it has been fair and the reasoned objections have been addressed, no further sign of agreement is needed. Discussions are for deliberation, issues for actionable work, and pull requests for reviewable changes.

## Stewarding a shared commons

Three principles guide how we look after the work we share:

- **Independence without historical amnesia.** We are independent of Spec Kitty, Inc., and we keep the history, the earlier copyright notices and the credit of everyone who contributed.
- **Reciprocity without exclusion.** Improvements to the core tools that are distributed or offered as a service are shared as source, and we invite their authors to bring them back to the commons. Nobody is shut out because they also build something of their own.
- **Stewardship without entitlement.** Looking after the commons gives us responsibilities towards it, not ownership of it or a claim over what others build with it.

In short: make participation permissive, make improvements to the commons reciprocal, and make the boundary explicit.

### Everyone is welcome to build on it

We welcome commercial participation. You may use the tools we steward at work, build independent proprietary integrations with them, offer services around them, including hosting them, and build businesses on the ecosystem. Community contributions are just as welcome, whether they come from individuals, volunteers or companies. You do not need our permission to do any of this, within the terms of each component's licence, and doing it does not imply our endorsement. The licences grant no right to present your product or service as Open Kitty or Spec Kitty, or as endorsed by us.

If you build on the commons, we invite you to give back: upstream your fixes and improvements, help maintain packs, and help others who use the tools.

### A community, not an organisation

Open Kitty is a community of contributors. It is not a legal entity: there is no Open Kitty foundation, company or non-profit association. We pursue a non-profit purpose and aspire to non-profit stewardship of the commons, and that is an ambition, not a description of an existing body. If a formal organisation is ever established, we will say so when it exists.

Spec Kitty was developed under Spec Kitty, Inc., which released it and the related repositories as open source under the MIT licence. In December 2026, with the authorisation of the company's leadership, the project repositories moved to the independent Open Kitty organisation on GitHub. [Our history](HISTORY.md) tells that story in full.

## How our work is licensed

We want people to build businesses with Open Kitty and our tools, and we don't want the community to become somebody else's unpaid R&D department. So the core tools (Spec Kitty, Charter, Events, Doc Kitty) are licensed under the EUPL-1.2 or later: anyone may use them, commercially too, but whoever distributes them or offers them as a service shares their changes. Open Packs stays MIT so that teams and companies can adapt its doctrine into their own packs, proprietary ones included, without obligation.

| Component | Licence |
| --- | --- |
| [Spec Kitty](https://github.com/open-kitty/spec-kitty) (the core) | [EUPL-1.2](https://interoperable-europe.ec.europa.eu/collection/eupl/eupl-text-eupl-12) or later; releases up to v4.0.0rc9 remain available under MIT |
| [Charter](https://github.com/open-kitty/spec-kitty-charter) | EUPL-1.2 or later; releases up to service-v0.1.0-rc.13, contract-charter-v0.2.0-rc.13 and contract-packs-v0.1.0-rc.8 remain available under MIT, and the generated client packages stay MIT |
| [Events](https://github.com/open-kitty/spec-kitty-events) | EUPL-1.2 or later; releases up to v12.0.0 (the package) and service-v0.1.0-rc.5 (the service) remain available under MIT |
| [Doc Kitty](https://github.com/open-kitty/doc-kitty) | EUPL-1.2 or later; releases up to v0.9.1 remain available under MIT |
| [Open Packs](https://github.com/open-kitty/open-packs) | MIT, unchanged |

The move to the EUPL was decided by consent in circle: it was proposed to the community, discussed, and no objections were raised ([recorded on 27 December 2026](https://github.com/open-kitty/wayfinder/blob/main/docs/context/operator-decision-2026-12-27-eupl-licensing.md)). The components are licensed "EUPL-1.2 or later", so the EUPL's own upgrade clause lets them move to a later version of the EUPL (Article 5). Each repository's own licence file is authoritative for that repository, including those not listed here.

The EUPL-1.2 for these components is granted by the Open Kitty Community and contributors, that is, the people and organisations who contribute to and distribute them; Open Kitty itself is not a legal entity. Parts of the code remain copyright Spec Kitty, Inc. and others, first released under the MIT licence; we keep those notices and the MIT terms continue to apply to those parts.

Once a component has moved to the EUPL, contributors certify the [Developer Certificate of Origin 1.1](https://developercertificate.org/) by adding a `Signed-off-by` line to each commit, confirming they have the right to submit the contribution under the component's licence; the component's pull request template asks them to confirm it. We do not ask for copyright assignment or a contributor licence agreement, so no one, including us, can take the work proprietary; the licence can change only with the agreement of its copyright holders, apart from the move to a later EUPL version that the licence itself allows.

### What stays as it was

Anyone may continue to use, modify and distribute the last MIT-licensed release under the MIT licence; the EUPL applies only to versions released after the change. The change does not withdraw any earlier grant. We keep the earlier copyright notices, including those of Spec Kitty, Inc., and the attribution of everyone who contributed.

### Where the boundary lies

The EUPL's obligations apply when you distribute or communicate one of these works, which includes providing access to its essential functionalities, for example as an online service (Article 1). If you do, with or without changes, you share it under the EUPL; keep its notices; include a copy of the licence; mark any changes you made; and provide its source code or point to a repository where it is freely available (Article 5).

A derivative work combined with code under a licence the EUPL lists as compatible may be distributed under that licence (Article 5 and the Appendix), and where that licence's obligations conflict with the EUPL's, the compatible licence prevails. This makes the reciprocity strong but not absolute.

Files that the tools generate or copy into your own project, such as templates, command files and doctrine, may be used, modified and distributed on any terms you choose; each component will state this exception alongside its licence. The exact text of the exception lands with each component's licence change.

The EUPL leaves what counts as a derivative work to applicable copyright law (Article 1). Packs and tools that call these components' APIs or command-line interfaces are, in our reading, separate works and remain yours. If you copy or adapt substantial parts of a component itself, that part stays under the EUPL, apart from the output exception above. Doctrine published in Open Packs is MIT and may be reused freely. Using the tools, at work or commercially, does not by itself bring your own work under the EUPL.

This section describes our intent, not legal advice. The licence texts are what apply; if you need certainty for your situation, consult a lawyer.

## Evolving our governance

As Open Kitty grows, we will establish explicit domains, decision authority and stewardship arrangements through the same principles. We do not present future structures as if they were already in place. The articles of any future formal organisation and its actual responsibilities will need to be established separately and consistently with applicable requirements.

We are making a commitment to practise sociocracy, rather than claiming that we have already implemented or mastered it.

## References and further reading

- [Sociocracy 3.0](https://sociocracy30.org/)
- [The Seven Principles](https://sociocracy30.org/the-details/principles/)
- [Sociocracy 3.0 — A Practical Guide](https://sociocracy30.org/guide/)
- [Governance, operations and policy](https://patterns.sociocracy30.org/governance.html)
- [Role](https://patterns.sociocracy30.org/role.html)
- [Resolve objections](https://patterns.sociocracy30.org/resolve-objections.html)

[Our purpose and mission](../README.md) · [Our creed](CREED.md) · [Our history](HISTORY.md)
