import * as React from 'react';
import {useQuery} from "@tanstack/react-query";
import {IGameDetailResponse} from "../../models/graphs";
import {HoursPlayedPie} from "../graphs/hours-played-pie";

export interface GameDetailPieProps {
    detail: 'gameDetail' | 'gameState' | 'gameName' | 'gameType' | 'largeAssetText' | 'smallAssetText'
    userId: string
    gameName: string
}

export const GameDetailPie: React.FC<GameDetailPieProps> = props => {
    const { data } = useQuery<IGameDetailResponse>({
        queryKey: [`userGameDetail${props.detail}`],
        queryFn: () => fetch(`/api/time/stats/${props.userId}/${props.gameName}/${props.detail}`).then(response => response.json())
    })

    if (!data) {
        return null
    }

    return <HoursPlayedPie entries={data.time_data} names={data.names} />
}