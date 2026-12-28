import * as React from 'react';

import { IStatsReponse } from '../../models/graphs';
import {useQuery} from "@tanstack/react-query";
import {HoursPie} from "../graphs/hours-pie";

export interface StatsProps {

}

export const StatsComponent: React.FC<StatsProps> = _ => {
    const { data } = useQuery<IStatsReponse>({
        queryKey: ['allUsersTwoWeeksGame'],
        queryFn: () => fetch(`/api/time/stats`).then(response => response.json())
    })

    if (data) {
        return (
            <div>
                <h2>2 weeks most played games</h2>
                <div className="ui two column stackable grid">
                    <div className="column">
                        <HoursPie names={data.game_names} entries={data.most_played}/>
                    </div>
                </div>
            </div>
        )
    } else {
        return null
    }
}

export default StatsComponent;