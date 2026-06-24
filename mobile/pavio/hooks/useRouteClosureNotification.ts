import { useEffect, useRef } from "react";
import { isRouteAffectedByClosure, UserRouteDoc, ClosureDoc } from "../shared/utils/routeClosureCheck";

type RouteWithId = UserRouteDoc & { id: string; name?: string };

type Params = {
    routes: RouteWithId[] | null | undefined;
    closures: ClosureDoc[] | null | undefined;
    onNotify: (route: RouteWithId, closure: ClosureDoc, title: string, body: string) => void;
};

export function useRouteNotifications({ routes, closures, onNotify }: Params) {
    const lastState = useRef<Record<string, boolean>>({});

    useEffect(() => {
        if (!routes?.length || !closures?.length) return;

        routes.forEach((route) => {
            const matchedClosure = closures.find((closure) =>
                isRouteAffectedByClosure(route, closure)
            );

            if (matchedClosure && !lastState.current[route.id]) {
                onNotify(
                    route,
                    matchedClosure,
                    "⚠️ Sperre auf deiner Route",
                    `Eine Baustelle betrifft "${route.name ?? "deine Strecke"}"`
                );
            }

            lastState.current[route.id] = !!matchedClosure;
        });
    }, [routes, closures, onNotify]);
}