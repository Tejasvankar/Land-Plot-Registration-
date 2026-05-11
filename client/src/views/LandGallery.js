import React, { Component } from 'react';
import { Spinner } from 'react-bootstrap';
import {
    Button, Card, CardBody, CardHeader, CardTitle, Col, Row, Table, Badge
} from "reactstrap";
import '../../node_modules/bootstrap/dist/css/bootstrap.min.css';
import Land from "../artifacts/Land.json";
import getWeb3 from "../getWeb3";
import MapComponent from '../components/MapComponent';
import { getIpfsUrl } from '../ipfsUtils';

class LandGallery extends Component {
    constructor(props) {
        super(props);

        this.state = {
            LandInstance: undefined,
            account: null,
            web3: null,
            lands: [],
            markers: [],
            registered: false,
            loading: true,
            viewMode: 'map', // 'map' or 'list'
        };
    }

    componentDidMount = async () => {
        // For refreshing page only once
        if (!window.location.hash) {
            window.location = window.location + '#loaded';
            window.location.reload();
        }

        try {
            // Get network provider and web3 instance
            const web3 = await getWeb3();
            const accounts = await web3.eth.getAccounts();
            const networkId = await web3.eth.net.getId();
            const deployedNetwork = Land.networks[networkId];
            const instance = new web3.eth.Contract(
                Land.abi,
                deployedNetwork && deployedNetwork.address,
            );

            this.setState({ LandInstance: instance, web3: web3, account: accounts[0] });

            const currentAddress = await web3.currentProvider.selectedAddress;
            const registered = await instance.methods.isBuyer(currentAddress).call();
            this.setState({ registered: registered });

            // Fetch all lands
            const count = await instance.methods.getLandsCount().call();
            const landsData = [];
            const markersData = [];

            for (let i = 1; i <= parseInt(count); i++) {
                const area = await instance.methods.getArea(i).call();
                const city = await instance.methods.getCity(i).call();
                const state = await instance.methods.getState(i).call();
                const price = await instance.methods.getPrice(i).call();
                const pid = await instance.methods.getPID(i).call();
                const survey = await instance.methods.getSurveyNumber(i).call();
                const ipfsHash = await instance.methods.getImage(i).call();
                const latitude = await instance.methods.getLatitude(i).call();
                const longitude = await instance.methods.getLongitude(i).call();
                const owner = await instance.methods.getLandOwner(i).call();
                const isRequested = await instance.methods.isRequested(i).call();

                const landData = {
                    id: i,
                    area,
                    city,
                    state,
                    price,
                    pid,
                    survey,
                    ipfsHash,
                    latitude,
                    longitude,
                    owner,
                    isRequested
                };

                landsData.push(landData);

                // Create marker if coordinates exist
                if (latitude && longitude && latitude !== '' && longitude !== '') {
                    const lat = parseFloat(latitude);
                    const lng = parseFloat(longitude);

                    if (!isNaN(lat) && !isNaN(lng)) {
                        const imageUrl = ipfsHash ? getIpfsUrl(ipfsHash) : '';
                        const popupContent = `
              <div style="min-width: 200px;">
                <h6 style="margin-bottom: 10px; color: #1e88e5;"><strong>Land #${i}</strong></h6>
                ${imageUrl ? `<img src="${imageUrl}" alt="Land" style="width: 100%; height: 120px; object-fit: cover; border-radius: 4px; margin-bottom: 8px;" />` : ''}
                <p style="margin: 4px 0;"><strong>Area:</strong> ${area} sqm</p>
                <p style="margin: 4px 0;"><strong>Location:</strong> ${city}, ${state}</p>
                <p style="margin: 4px 0;"><strong>Price:</strong> ${price} ETH</p>
                <p style="margin: 4px 0;"><strong>PID:</strong> ${pid}</p>
                <p style="margin: 4px 0;"><strong>Status:</strong> ${isRequested ? '<span style="color: orange;">Requested</span>' : '<span style="color: green;">Available</span>'}</p>
              </div>
            `;

                        markersData.push({
                            lat,
                            lng,
                            popup: popupContent
                        });
                    }
                }
            }

            this.setState({ lands: landsData, markers: markersData, loading: false });

        } catch (error) {
            alert('Failed to load web3, accounts, or contract. Check console for details.');
            console.error(error);
            this.setState({ loading: false });
        }
    };

    requestLand = (seller_address, land_id) => async () => {
        try {
            await this.state.LandInstance.methods.requestLand(
                seller_address,
                land_id
            ).send({
                from: this.state.account,
                gas: 2100000
            });
            alert('Land request submitted successfully!');
            window.location.reload(false);
        } catch (error) {
            console.error('Error requesting land:', error);
            alert('Failed to request land. Please try again.');
        }
    };

    render() {
        if (this.state.loading || !this.state.web3) {
            return (
                <div className="content">
                    <div style={{ textAlign: 'center', padding: '50px' }}>
                        <Spinner animation="border" variant="primary" />
                        <p style={{ marginTop: '20px' }}>Loading land gallery...</p>
                    </div>
                </div>
            );
        }

        if (!this.state.registered) {
            return (
                <div className="content">
                    <Row>
                        <Col xs="12">
                            <Card className="card-chart">
                                <CardBody>
                                    <h1>You are not registered as a buyer to view this page</h1>
                                </CardBody>
                            </Card>
                        </Col>
                    </Row>
                </div>
            );
        }

        const { viewMode, lands, markers } = this.state;
        const centerLat = markers.length > 0 ? markers.reduce((sum, m) => sum + m.lat, 0) / markers.length : 0.0236;
        const centerLng = markers.length > 0 ? markers.reduce((sum, m) => sum + m.lng, 0) / markers.length : 37.9062;

        return (
            <div className="content">
                <Row>
                    <Col lg="12">
                        <Card>
                            <CardHeader>
                                <Row>
                                    <Col md="8">
                                        <CardTitle tag="h4">
                                            <i className="tim-icons icon-map-big" style={{ marginRight: '10px' }}></i>
                                            Land Gallery
                                        </CardTitle>
                                        <p className="card-category">
                                            Browse available lands on the map or in list view
                                        </p>
                                    </Col>
                                    <Col md="4" style={{ textAlign: 'right' }}>
                                        <Button
                                            color={viewMode === 'map' ? 'primary' : 'secondary'}
                                            size="sm"
                                            onClick={() => this.setState({ viewMode: 'map' })}
                                            style={{ marginRight: '10px' }}
                                        >
                                            <i className="tim-icons icon-map-big"></i> Map View
                                        </Button>
                                        <Button
                                            color={viewMode === 'list' ? 'primary' : 'secondary'}
                                            size="sm"
                                            onClick={() => this.setState({ viewMode: 'list' })}
                                        >
                                            <i className="tim-icons icon-bullet-list-67"></i> List View
                                        </Button>
                                    </Col>
                                </Row>
                            </CardHeader>
                            <CardBody>
                                {viewMode === 'map' ? (
                                    <div>
                                        {markers.length > 0 ? (
                                            <>
                                                <p className="text-muted" style={{ marginBottom: '15px' }}>
                                                    <i className="tim-icons icon-pin"></i> Click on markers to view land details
                                                </p>
                                                <MapComponent
                                                    center={[centerLat, centerLng]}
                                                    zoom={markers.length === 1 ? 12 : 7}
                                                    height="600px"
                                                    markers={markers}
                                                    interactive={false}
                                                />
                                            </>
                                        ) : (
                                            <div style={{ textAlign: 'center', padding: '50px' }}>
                                                <i className="tim-icons icon-square-pin" style={{ fontSize: '48px', color: '#888' }}></i>
                                                <h4 style={{ marginTop: '20px', color: '#888' }}>No lands with location data available</h4>
                                                <p className="text-muted">Lands will appear here once sellers add location coordinates</p>
                                            </div>
                                        )}
                                    </div>
                                ) : (
                                    <Table className="tablesorter" responsive>
                                        <thead className="text-primary">
                                            <tr>
                                                <th>#</th>
                                                <th>Area (sqm)</th>
                                                <th>Location</th>
                                                <th>Price (ETH)</th>
                                                <th>PID</th>
                                                <th>Survey #</th>
                                                <th>Coordinates</th>
                                                <th>Status</th>
                                                <th>Action</th>
                                            </tr>
                                        </thead>
                                        <tbody>
                                            {lands.map((land) => (
                                                <tr key={land.id}>
                                                    <td>{land.id}</td>
                                                    <td>{land.area}</td>
                                                    <td>{land.city}, {land.state}</td>
                                                    <td>{land.price}</td>
                                                    <td>{land.pid}</td>
                                                    <td>{land.survey}</td>
                                                    <td>
                                                        {land.latitude && land.longitude ? (
                                                            <small>
                                                                {parseFloat(land.latitude).toFixed(4)}, {parseFloat(land.longitude).toFixed(4)}
                                                            </small>
                                                        ) : (
                                                            <span className="text-muted">N/A</span>
                                                        )}
                                                    </td>
                                                    <td>
                                                        {land.isRequested ? (
                                                            <Badge color="warning">Requested</Badge>
                                                        ) : (
                                                            <Badge color="success">Available</Badge>
                                                        )}
                                                    </td>
                                                    <td>
                                                        <Button
                                                            color="primary"
                                                            size="sm"
                                                            onClick={this.requestLand(land.owner, land.id)}
                                                            disabled={land.isRequested}
                                                        >
                                                            {land.isRequested ? 'Requested' : 'Request'}
                                                        </Button>
                                                    </td>
                                                </tr>
                                            ))}
                                        </tbody>
                                    </Table>
                                )}
                            </CardBody>
                        </Card>
                    </Col>
                </Row>
            </div>
        );
    }
}

export default LandGallery;
