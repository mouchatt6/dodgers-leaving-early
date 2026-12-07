/** Python listings from Appendix A of main.tex (verbatim). */
export const CODE_LISTINGS: { id: string; title: string; code: string }[] = [
  {
    id: 'game',
    title: 'The game and the best-response test',
    code: String.raw`class Game:
    def __init__(self, V, T, t):
        self.V, self.t = V, tuple(t)
        self.T = tuple(T) if isinstance(T, (tuple, list)) else (T, T, T)
        # What I get when m of the OTHER two fans leave:
        self.leave = [-self.t[m] for m in range(N)]             # m+1 leavers
        self.stay = [V - self.T[N - 1 - m] for m in range(N)]   # 3-m stayers
        self.gain = [self.leave[m] - self.stay[m] for m in range(N)]
        assert self.gain[0] > self.gain[1] > self.gain[2], \
            "model assumes leaving gets less attractive as more fans leave"

    def options(self, i, q):
        """Fan i's expected payoff from (leaving, staying) against the others' q."""
        a, b = [q[j] for j in range(N) if j != i]
        p = ((1 - a) * (1 - b), a * (1 - b) + b * (1 - a), a * b)
        return (sum(p[m] * self.leave[m] for m in range(N)),
                sum(p[m] * self.stay[m] for m in range(N)))

    def payoffs(self, q):
        out = []
        for i in range(N):
            L, S = self.options(i, q)
            out.append(q[i] * L + (1 - q[i]) * S)
        return out

    def regret(self, q):
        """Largest gain any fan can get by deviating alone. Zero <=> Nash
        equilibrium. (The gains c of the best-response test.)"""
        worst = 0
        for i in range(N):
            L, S = self.options(i, q)
            worst = max(worst, max(L, S) - (q[i] * L + (1 - q[i]) * S))
        return worst`,
  },
  {
    id: 'equilibria',
    title: 'Finding all equilibria',
    code: String.raw`    def equilibria(self):
        """All Nash equilibria, by trying every support: each fan is S, L, or
        mixing. A mixing fan must be indifferent between L and S (equilibrium
        principle): the expected gain from leaving, over what the others do, is 0.
        """
        g = self.gain
        found, notes = [], []
        for support in product("SLM", repeat=N):
            mixers = [i for i in range(N) if support[i] == "M"]
            m = support.count("L")  # fans who leave for sure
            candidates = []
            if len(mixers) == 0:
                candidates = [None]
            elif len(mixers) == 1:
                # Indifferent only if the pure others happen to make L tie with
                # S; then a whole segment of q works. Not generic.
                if g[m] == 0:
                    notes.append(f"degenerate tie: support {''.join(support)} "
                                 f"is an equilibrium for a range of q")
                continue
            elif len(mixers) == 2:
                # Each mixer faces the other mixer (leaves w.p. q) and the pure
                # fan:  g(m)(1-q) + g(m+1) q = 0
                candidates = [F(g[m]) / F(g[m] - g[m + 1])]
            else:
                # All three mix. Subtracting two fans' equations gives
                # (q_j - q_k) * (negative number) = 0, so the solution is
                # symmetric:  g0 (1-q)^2 + 2 g1 q(1-q) + g2 q^2 = 0.
                a, b, c = g[0] - 2 * g[1] + g[2], 2 * (g[1] - g[0]), g[0]
                if a == 0:
                    candidates = [F(-c) / F(b)]
                elif b * b - 4 * a * c >= 0:
                    r = sqrt(b * b - 4 * a * c)
                    candidates = [(-b + s * r) / (2 * a) for s in (1, -1)]
            for x in candidates:
                if x is not None and not (0 < x < 1):
                    continue
                q = [x if support[i] == "M" else (1 if support[i] == "L" else 0)
                     for i in range(N)]
                if self.regret(q) <= TOL and q not in found:
                    found.append(q)
        return found, notes`,
  },
  {
    id: 'nash-step',
    title: 'The map B',
    code: String.raw`def nash_step(game, q):
    """One step of the map B: each fan shifts weight toward the
    option that would have paid more. Fixed points of B = Nash equilibria."""
    new = []
    for i in range(3):
        L, S = game.options(i, q)
        now = q[i] * L + (1 - q[i]) * S
        cL, cS = max(L - now, 0), max(S - now, 0)
        new.append((q[i] + cL) / (1 + cL + cS))
    return new`,
  },
];
